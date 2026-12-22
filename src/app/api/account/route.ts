import { cookies } from "next/headers";
import { z } from "zod";
import {
  checkPassword, cookieName, db, digest, endpoint, hashPassword, matches, rateLimit,
  secret, session, setCookie, ShopError, tokenHash,
} from "@/lib/server";
import { addressSchema } from "@/lib/shop";
import { paymentConfig } from "@/lib/razorpay";

export const dynamic = "force-dynamic";
const email = z.string().trim().toLowerCase().email("Enter a valid email address.").max(254);
const password = z.string().min(10, "Use at least 10 characters for your password.").max(128);
const formSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("signup"), email, password, name: z.string().trim().min(2).max(90), accept: z.literal(true) }),
  z.object({ action: z.literal("login"), email, password: z.string().min(1).max(128) }),
  z.object({ action: z.literal("reset"), email, password, recovery: z.string().trim().min(1).max(100) }),
  z.object({ action: z.literal("staff"), key: z.string().trim().min(1).max(100) }),
  z.object({ action: z.literal("logout") }),
  z.object({ action: z.literal("address"), address: addressSchema.nullable() }),
]);

export const GET = endpoint(async () => {
  const user = await session();
  const payment = paymentConfig();
  if (!user) return { customer: null, staff: false, orders: [], payment };
  const sql = db();
  if (user.staff) {
    const [orders, designs] = await sql.transaction([
      sql`SELECT o.*, c.email FROM orders o JOIN customers c ON o.customer_id=c.id
        WHERE o.gateway_mode IS DISTINCT FROM 'test' OR ${payment?.mode === "test"}::boolean ORDER BY o.created_at DESC`,
      sql`SELECT id, name, phone, preferences, outfit IS NOT NULL AS has_outfit, status, revision, created_at
          FROM custom_nails ORDER BY created_at DESC`,
    ]);
    return { staff: true, customer: null, orders, designs, payment };
  }
  const { name, email, address } = user;
  const orders = await sql`SELECT * FROM orders WHERE customer_id=${user.customer_id}
    AND (gateway_mode IS DISTINCT FROM 'test' OR ${payment?.mode === "test"}::boolean) ORDER BY created_at DESC`;
  return { customer: { name, email, address }, staff: false, orders, payment };
});

export const POST = endpoint(async request => {
  const form = formSchema.parse(await request.json());
  const sql = db();
  if (form.action === "logout") {
    await sql`DELETE FROM sessions WHERE token_hash=${tokenHash()}`;
    cookies().delete(cookieName);
    return {};
  }
  if (form.action === "address") {
    const user = await session();
    if (!user?.customer_id) throw new ShopError("Please sign in again.", 401);
    await sql`UPDATE customers SET address=${form.address ? JSON.stringify(form.address) : null}::jsonb WHERE id=${user.customer_id}`;
    return {};
  }
  const ip = request.headers.get("x-vercel-forwarded-for") ?? request.ip ?? "local";
  await rateLimit("auth:" + ip, 40);
  if (Math.random() < 0.05) {
    await sql.transaction([
      sql`DELETE FROM sessions WHERE expires_at < now()`,
      sql`DELETE FROM request_limits WHERE expires_at < now()`,
    ]);
  }
  const token = secret();
  const tokenDigest = digest(token);
  if (form.action === "staff") {
    if (!matches(form.key, process.env.STAFF_KEY_HASH?.trim() || "")) throw new ShopError("Invalid staff key.", 401);
    await sql`INSERT INTO sessions(token_hash,staff,expires_at) VALUES (${tokenDigest},true,now()+interval '8 hours')`;
    setCookie(token, true);
    return {};
  }
  await rateLimit("email:" + form.email, 15);
  const recovery = secret();
  if (form.action === "signup") {
    const hash = await hashPassword(form.password);
    const rows = await sql`
      WITH created AS (
        INSERT INTO customers(email,name,password_hash,recovery_hash)
        VALUES (${form.email},${form.name},${hash},${digest(recovery)})
        ON CONFLICT(email) DO NOTHING RETURNING id
      )
      INSERT INTO sessions(token_hash,customer_id,expires_at)
      SELECT ${tokenDigest},id,now()+interval '30 days' FROM created RETURNING customer_id`;
    if (!rows.length) throw new ShopError("This email is already registered. Try signing in.", 409);
  } else if (form.action === "reset") {
    const hash = await hashPassword(form.password);
    const rows = await sql`
      WITH changed AS (
        UPDATE customers SET password_hash=${hash}, recovery_hash=${digest(recovery)}
        WHERE email=${form.email} AND recovery_hash=${digest(form.recovery)} RETURNING id
      ), revoked AS (DELETE FROM sessions WHERE customer_id IN (SELECT id FROM changed))
      INSERT INTO sessions(token_hash,customer_id,expires_at)
      SELECT ${tokenDigest},id,now()+interval '30 days' FROM changed RETURNING customer_id`;
    if (!rows.length) throw new ShopError("Check your email and recovery code.", 401);
  } else {
    const [row] = await sql`SELECT id,password_hash FROM customers WHERE email=${form.email}`;
    if (!await checkPassword(form.password, row?.password_hash)) throw new ShopError("Check your email and password.", 401);
    const inserted = await sql`
      INSERT INTO sessions(token_hash,customer_id,expires_at)
      SELECT ${tokenDigest},id,now()+interval '30 days' FROM customers
      WHERE id=${row.id} AND password_hash=${row.password_hash} RETURNING customer_id`;
    if (!inserted.length) throw new ShopError("Please sign in again.", 401);
  }
  setCookie(token);
  return form.action === "login" ? {} : { recovery };
});
