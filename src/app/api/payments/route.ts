import { z } from "zod";
import { db, endpoint, session, rateLimit, ShopError } from "@/lib/server";
import { checkSignature, checkoutTicket, due, openOrder, paymentConfig, payRef, syncPayment } from "@/lib/razorpay";
import { welcome } from "@/lib/offers";
import type { Order } from "@/lib/shop";

const input = z.object({
  id: z.string().regex(/^AN-[A-F0-9]{16}$/),
  action: z.enum(["start", "verify", "check"]),
  amount: z.number().int().positive().optional(),
  result: z.object({
    razorpay_order_id: z.string(),
    razorpay_payment_id: payRef,
    razorpay_signature: z.string(),
  }).optional(),
});

export const POST = endpoint(async request => {
  const user = await session();
  if (!user?.customer_id && !user?.staff) throw new ShopError("Sign in to view payment status.", 401);
  const form = input.parse(await request.json());
  const config = paymentConfig();
  if (!config || (config.mode === "live" && request.headers.get("host") !== "theanvera.in")) {
    throw new ShopError("Online payment is unavailable. Contact the shop.", 503);
  }
  if (user.staff && form.action !== "check") throw new ShopError("Customer sign-in required.", 403);
  await rateLimit("payments:" + (user.customer_id || "staff"), 90);
  const sql = db();
  const [row] = await sql`SELECT * FROM orders WHERE id=${form.id} AND gateway_mode=${config.mode}
    AND (customer_id=${user.customer_id} OR ${!!user.staff}::boolean)`;
  if (!row) throw new ShopError("Payment order unavailable.", 404);
  const order = row as Order;
  if (form.action === "verify") {
    const result = form.result;
    if (!result || !order.gateway_order || result.razorpay_order_id !== order.gateway_order ||
        !checkSignature(order.gateway_order + "|" + result.razorpay_payment_id, result.razorpay_signature, process.env.RAZORPAY_KEY_SECRET)) {
      throw new ShopError("Unable to verify this payment. Check your order status.", 400);
    }
    return syncPayment(order, result.razorpay_payment_id);
  }
  if (form.action === "check") return order.gateway_order ? syncPayment(order) : { paid: false, pending: false };
  if (order.paid) return { paid: true };
  if (!["Confirmed","Received"].includes(order.status) ||
      (order.claim && !["Resolved","Declined"].includes(order.claim.status)) || due(order) !== form.amount) {
    throw new ShopError("Order or price changed. Refresh the page before paying.", 409);
  }
  if (order.gateway_order) {
    const state = await syncPayment(order);
    if (state.paid || state.pending) return state;
  }
  if (order.promotion === welcome) {
    const used = await sql`SELECT 1 FROM orders WHERE customer_id=${user.customer_id}
      AND (gateway_mode=${config.mode} OR gateway_mode IS NULL) AND id<>${order.id}
      AND (paid OR (promotion=${welcome} AND gateway_order IS NOT NULL AND status<>'Cancelled')) LIMIT 1`;
    if (used.length) throw new ShopError("First-order offer already used or reserved. Check your orders.", 409);
  }
  const ref = await openOrder(order);
  if (config.mode === "live") {
    return { ticket: checkoutTicket(order.id, ref, due(order)), amount: due(order), currency: "INR" };
  }
  return { key: process.env.RAZORPAY_KEY_ID, order_id: ref, amount: due(order), currency: "INR",
    prefill: { name: order.address.name, email: user.email, contact: "+91" + order.address.phone } };
});
