import { neon } from "@neondatabase/serverless";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";

export const db = () => neon(process.env.DATABASE_URL!);
export const digest = (text: string) => createHash("sha256").update(text).digest("hex");
export const secret = () => randomBytes(32).toString("base64url");
export const cookieName = "anvera-session";

export class ShopError extends Error {
  constructor(message: string, readonly status = 400) { super(message); }
}

export function matches(input: string, expected: string) {
  const actual = Buffer.from(digest(input), "hex");
  const target = Buffer.from(expected, "hex");
  return target.length === actual.length && timingSafeEqual(actual, target);
}

function derive(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 },
      (error, key) => error ? reject(error) : resolve(key));
  });
}

export async function hashPassword(password: string) {
  const salt = secret();
  return salt + "." + (await derive(password, salt)).toString("hex");
}

export async function checkPassword(password: string, stored?: string) {
  const [salt, hash] = stored?.split(".") ?? [secret(), "00".repeat(64)];
  const candidate = await derive(password, salt);
  return timingSafeEqual(candidate, Buffer.from(hash, "hex")) && Boolean(stored);
}

export function tokenHash() {
  return digest(cookies().get(cookieName)?.value ?? "");
}

export async function session() {
  if (!cookies().has(cookieName)) return null;
  const sql = db();
  const [row] = await sql`
    SELECT s.staff, s.customer_id, c.email, c.name, c.address
    FROM sessions s LEFT JOIN customers c ON c.id = s.customer_id
    WHERE s.token_hash = ${tokenHash()} AND s.expires_at > now()`;
  return row ?? null;
}

export function setCookie(token: string, staff = false) {
  cookies().set(cookieName, token, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
    maxAge: staff ? 8 * 3600 : 30 * 86400, path: "/",
  });
}

export async function rateLimit(key: string, max: number) {
  const sql = db();
  const [row] = await sql`
    INSERT INTO request_limits(bucket, attempts, expires_at)
    VALUES (${digest(key)}, 1, now() + interval '15 minutes')
    ON CONFLICT(bucket) DO UPDATE SET
      attempts = CASE WHEN request_limits.expires_at < now() THEN 1 ELSE request_limits.attempts + 1 END,
      expires_at = CASE WHEN request_limits.expires_at < now() THEN excluded.expires_at ELSE request_limits.expires_at END
    RETURNING attempts`;
  if (row.attempts > max) throw new ShopError("Too many attempts. Please try again in 15 minutes.", 429);
}

export function endpoint(handler: (request: NextRequest) => Promise<unknown>, maxBytes = 16000) {
  return async (request: NextRequest) => {
    const headers = { "Cache-Control": "private, no-store" };
    try {
      if (request.method !== "GET") {
        const origin = request.headers.get("origin");
        if (!origin || new URL(origin).host !== request.headers.get("host") ||
            request.headers.get("content-type")?.split(";")[0] !== "application/json") {
          throw new ShopError("Please submit this form from the shop.", 403);
        }
        if (Number(request.headers.get("content-length")) > maxBytes) throw new ShopError("Form too large.", 413);
      }
      return NextResponse.json(await handler(request), { headers });
    } catch (err) {
      if (err instanceof ZodError) {
        return NextResponse.json({ error: err.issues[0].message }, { status: 400, headers });
      }
      if (err instanceof ShopError) {
        return NextResponse.json({ error: err.message }, { status: err.status, headers });
      }
      const invalid = err instanceof SyntaxError;
      return NextResponse.json({ error: invalid ? "Invalid form." : "We couldn’t complete that request. Please try again." },
        { status: invalid ? 400 : 503, headers });
    }
  };
}
