import { randomBytes } from "node:crypto";
import { z } from "zod";
import { nailSets } from "@/data/anvera-nails";
import { paymentConfig } from "@/lib/razorpay";
import { offer, welcome } from "@/lib/offers";
import { addressSchema, decisions, orderItems, reasons, stages, type Order } from "@/lib/shop";
import { db, endpoint, rateLimit, session, ShopError } from "@/lib/server";

const orderId = z.string().regex(/^AN-[A-F0-9]{16}$/);
const createSchema = z.object({
  requestId: z.string().uuid(),
  address: addressSchema,
  saveAddress: z.boolean(),
  bag: z.record(z.string(), z.number().int().min(1).max(99)),
  prices: z.record(z.string(), z.number().int().positive()).optional(),
  notes: z.string().trim().max(300),
  accept: z.literal(true),
  coupon: z.literal(welcome).optional(),
  total: z.number().int().positive().optional(),
  shipping: z.number().int().nullable().optional(),
  gateway: z.enum(["live", "test"]).nullable().optional(),
});
const claimSchema = z.object({
  id: orderId, reason: z.enum(reasons),
  details: z.string().trim().min(5, "Please add a short description.").max(1000),
});
const staffSchema = z.object({
  id: orderId, revision: z.number().int().nonnegative(),
  status: z.enum([...stages, "Cancelled"]),
  shipping: z.number().int().min(0).max(10000).nullable(),
  paid: z.boolean(),
  carrier: z.string().trim().max(80), tracking: z.string().trim().max(100),
  decision: z.enum(decisions).optional(), reply: z.string().trim().max(500),
});

export const POST = endpoint(async request => {
  const user = await session();
  if (!user?.customer_id) throw new ShopError("Please sign in to place your order.", 401);
  const input = createSchema.parse(await request.json());
  const config = paymentConfig();
  if (!config || config.shipping === null) {
    throw new ShopError("Payment is temporarily unavailable. Please try again before placing your order.", 503);
  }
  const { shipping, mode } = config;
  if ((input.shipping ?? null) !== shipping || (input.gateway ?? null) !== mode) {
    throw new ShopError("Checkout changed. Reload to check shipping and payment.", 409);
  }
  const items = orderItems(input.bag);
  if (!items.length || Object.keys(input.bag).some(id => !nailSets.some(product => product.id === id))) {
    throw new ShopError("A set is unavailable. Reload checkout to review your bag.", 409);
  }
  if (items.some(item => item.price !== input.prices?.[item.id])) {
    throw new ShopError("Prices have changed. Reload checkout to review the current prices.", 409);
  }
  const sql = db();
  await rateLimit("orders:" + user.customer_id, 20);
  const { subtotal, promotion, discount } = offer(items, input.coupon);
  if ((discount || input.total !== undefined) && input.total !== subtotal + shipping) {
    throw new ShopError("Your offer changed. Reload checkout to review the total.", 409);
  }
  if (promotion === welcome) {
    const rows = await sql`SELECT 1 FROM orders WHERE customer_id=${user.customer_id}
      AND (gateway_mode=${mode} OR gateway_mode IS NULL) AND paid LIMIT 1`;
    if (rows.length) throw new ShopError("ANVERA5 is for first orders only. Reload checkout.", 409);
  }
  const id = "AN-" + randomBytes(8).toString("hex").toUpperCase();
  const address = JSON.stringify(input.address);
  const history = JSON.stringify([{ status: "Received", date: new Date().toISOString() }]);
  // A shopper may start over in a new tab after closing Razorpay. Resume the newest
  // matching draft, keeping the original request ID for network retries.
  const [existing] = await sql`SELECT id, status, paid, claim FROM orders
    WHERE customer_id=${user.customer_id} AND gateway_mode=${mode}
      AND created_at >= now() - interval '24 hours'
      AND items=${JSON.stringify(items)}::jsonb AND address=${address}::jsonb AND notes=${input.notes}
      AND shipping=${shipping} AND subtotal=${subtotal} AND promotion IS NOT DISTINCT FROM ${promotion}
      AND NOT EXISTS (SELECT 1 FROM orders WHERE customer_id=${user.customer_id} AND request_id=${input.requestId})
    ORDER BY created_at DESC LIMIT 1`;
  if (existing && existing.status === "Received" && !existing.paid && !existing.claim) {
    if (input.saveAddress) await sql`UPDATE customers SET address=${address}::jsonb WHERE id=${user.customer_id}`;
    return { id: existing.id, identical: true };
  }
  const [order] = await sql`
    WITH placed AS (
      INSERT INTO orders(id,customer_id,request_id,items,address,notes,subtotal,history,shipping,gateway_mode,promotion)
      VALUES (${id},${user.customer_id},${input.requestId},${JSON.stringify(items)}::jsonb,
              ${address}::jsonb,${input.notes},${subtotal},${history}::jsonb,${shipping},${mode},${promotion})
      ON CONFLICT (customer_id,request_id) DO UPDATE SET request_id=excluded.request_id
      RETURNING id,customer_id,address,items,notes,gateway_mode,shipping,subtotal,promotion
    ), saved AS (
      UPDATE customers SET address=placed.address FROM placed
      WHERE customers.id=placed.customer_id AND placed.id=${id} AND ${input.saveAddress}
    )
    SELECT id, (address=${address}::jsonb AND items=${JSON.stringify(items)}::jsonb AND notes=${input.notes}
      AND subtotal=${subtotal} AND promotion IS NOT DISTINCT FROM ${promotion}
      AND gateway_mode IS NOT DISTINCT FROM ${mode} AND shipping IS NOT DISTINCT FROM ${shipping}) AS identical FROM placed`;
  return { id: order.id, identical: order.identical };
});

export const PATCH = endpoint(async request => {
  const user = await session();
  if (!user) throw new ShopError("Please sign in again.", 401);
  const sql = db();
  const input = await request.json();
  if (!user.staff) {
    const form = claimSchema.parse(input);
    const claim = { reason: form.reason, details: form.details, status: "Requested", date: new Date().toISOString() };
    const rows = await sql`UPDATE orders SET claim=${JSON.stringify(claim)}::jsonb, revision=revision+1
      WHERE id=${form.id} AND customer_id=${user.customer_id} AND claim IS NULL
        AND (status <> 'Cancelled' OR paid)
        AND (${form.reason} <> 'Cancel before dispatch' OR status IN ('Received','Confirmed','Packed'))
      RETURNING id`;
    if (!rows.length) throw new ShopError("This request is unavailable or already submitted. Refresh your orders.", 409);
    return { id: form.id };
  }

  const form = staffSchema.parse(input);
  const [row] = await sql`SELECT * FROM orders WHERE id=${form.id} AND revision=${form.revision}`;
  if (!row) throw new ShopError("This order changed. Refresh before saving.", 409);
  const order = row as Order;
  if (order.gateway_mode) {
    if (form.paid !== order.paid) throw new ShopError("Only Razorpay can confirm this payment.");
    if ((order.shipping !== null || order.gateway_order) && order.shipping !== form.shipping) throw new ShopError("Shipping is locked to the checkout total.");
    if ((!order.paid || order.refunded_paise > 0) && !["Received","Cancelled"].includes(form.status) && form.status !== order.status) {
      throw new ShopError("Check payment and refund status before dispatch.");
    }
    if (form.decision === "Refund issued" && !order.refunded_paise) throw new ShopError("Verify the processed Razorpay refund first.");
  }
  const nextStage = order.status === "Cancelled" ? null : stages[stages.indexOf(order.status)+1];
  const canCancel = form.status === "Cancelled" && ["Received","Confirmed","Packed"].includes(order.status);
  if (form.status !== order.status && form.status !== nextStage && !canCancel) {
    throw new ShopError("Choose the next delivery stage or cancel before dispatch.");
  }
  if ((form.paid || !["Received","Cancelled"].includes(form.status)) && form.shipping === null) {
    throw new ShopError("Enter shipping charges. Use 0 for free shipping.");
  }
  if (order.paid && (!form.paid || order.shipping !== form.shipping)) {
    throw new ShopError("Payment and shipping charges are locked after receipt.");
  }
  if (["Shipped","Delivered"].includes(form.status) && (!form.carrier || !form.tracking)) {
    throw new ShopError("Enter the courier and tracking number.");
  }
  let claim = order.claim;
  if (claim && form.decision) {
    if (claim.status === "Refund issued" && form.decision !== claim.status) throw new ShopError("This refund was already issued.");
    if (form.decision === "Refund issued" && (!order.paid || claim.status !== "Approved" && claim.status !== form.decision)) {
      throw new ShopError("Approve the request and confirm the payment before recording an issued refund.");
    }
    if (form.decision !== "Requested" && !form.reply) throw new ShopError("Add a reply for the customer.");
    claim = { ...claim, status: form.decision, reply: form.reply };
  }
  if (form.status !== order.status) order.history.push({ status: form.status, date: new Date().toISOString() });
  const updated = await sql`UPDATE orders SET status=${form.status}, shipping=${form.shipping}, paid=${form.paid},
    carrier=${form.carrier}, tracking=${form.tracking}, history=${JSON.stringify(order.history)}::jsonb,
    claim=${claim ? JSON.stringify(claim) : null}::jsonb, revision=revision+1
    WHERE id=${form.id} AND revision=${form.revision} RETURNING id`;
  if (!updated.length) throw new ShopError("Another update was saved. Refresh before retrying.", 409);
  return { id: form.id };
});
