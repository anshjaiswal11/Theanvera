import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { db, ShopError } from "@/lib/server";
import type { Order, PaymentConfig } from "@/lib/shop";

export function paymentConfig(): PaymentConfig | null {
  const mode = process.env.RAZORPAY_MODE;
  const key = process.env.RAZORPAY_KEY_ID;
  if (mode !== "live" && mode !== "test") return null;
  if (!key?.startsWith("rzp_" + mode + "_") || !process.env.RAZORPAY_KEY_SECRET?.trim()) return null;
  if (mode === "test" && process.env.VERCEL_ENV === "production") return null;
  if (mode === "live" && (process.env.VERCEL_ENV !== "production" ||
      process.env.RAZORPAY_APPROVED_HOST !== "www.theanvera.in" || !process.env.RAZORPAY_WEBHOOK_SECRET?.trim())) return null;
  // Catalogue prices include delivery. Never silently switch to order-only checkout.
  const fee = process.env.RAZORPAY_SHIPPING_INR?.trim() || "0";
  if (!/^(0|[1-9]\d{0,3}|10000)$/.test(fee)) return null;
  return { mode, shipping: Number(fee) };
}

export function checkSignature(data: string | Buffer, signature: string, secret?: string) {
  if (!secret || !/^[\da-f]{64}$/i.test(signature)) return false;
  const expected = createHmac("sha256", secret).update(data).digest();
  return timingSafeEqual(expected, Buffer.from(signature, "hex"));
}

// A short-lived POST carries no address, customer cookie or payment credentials across hosts.
export function checkoutTicket(id: string, ref: string, amount: number) {
  const data = ["checkout-v1", id, ref, amount, Date.now() + 120000].join(".");
  return data + "." + createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!).update(data).digest("hex");
}

export function readTicket(ticket: string) {
  const [version, id, ref, amount, expires, signature, ...extra] = ticket.split(".");
  if (extra.length || version !== "checkout-v1" || !signature || !/^AN-[A-F0-9]{16}$/.test(id) ||
      !orderRef.safeParse(ref).success || !/^\d+$/.test(amount) || !/^\d+$/.test(expires) ||
      Number(expires) <= Date.now() ||
      !checkSignature(ticket.slice(0, ticket.lastIndexOf(".")), signature, process.env.RAZORPAY_KEY_SECRET)) return null;
  return { id, ref, amount: Number(amount) };
}

async function gateway(path: string, body?: object) {
  const auth = Buffer.from(process.env.RAZORPAY_KEY_ID + ":" + process.env.RAZORPAY_KEY_SECRET).toString("base64");
  try {
    const response = await fetch("https://api.razorpay.com/v1/" + path, {
      method: body ? "POST" : "GET", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000),
      headers: { Authorization: "Basic " + auth, "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!response.ok) throw new Error();
    return await response.json();
  } catch {
    throw new ShopError("Unable to reach Razorpay. Check your order status before retrying payment.", 503);
  }
}

const orderRef = z.string().regex(/^order_[a-zA-Z0-9]+$/);
export const payRef = z.string().regex(/^pay_[a-zA-Z0-9]+$/);
const payment = z.object({
  id: payRef, order_id: orderRef, amount: z.number().int().positive(), currency: z.literal("INR"),
  status: z.string(), captured: z.boolean(), amount_refunded: z.number().int().nonnegative(),
});

export function due(order: Order) {
  if (order.shipping === null) throw new ShopError("Please wait for the final shipping charge.", 409);
  return (order.subtotal + order.shipping) * 100;
}

// Only the winning database reference can be sent to Checkout, even across simultaneous tabs.
export async function openOrder(order: Order) {
  if (order.gateway_order) return order.gateway_order;
  const amount = due(order);
  const created = await gateway("orders", { amount, currency: "INR", receipt: order.id, partial_payment: false });
  if (!orderRef.safeParse(created.id).success || created.amount !== amount || created.currency !== "INR" ||
      created.receipt !== order.id || created.status !== "created") throw new ShopError("Please refresh your order.", 409);
  const sql = db();
  const [row] = await sql`UPDATE orders SET gateway_order=COALESCE(gateway_order,${created.id}),
    revision=revision+CASE WHEN gateway_order IS NULL THEN 1 ELSE 0 END
    WHERE id=${order.id} AND gateway_mode=${order.gateway_mode} AND paid=false AND status IN ('Received','Confirmed')
    AND shipping=${order.shipping} AND subtotal=${order.subtotal}
    AND (claim IS NULL OR claim->>'status' IN ('Resolved','Declined')) RETURNING gateway_order`;
  if (!row) throw new ShopError("Order changed. Refresh before paying.", 409);
  return row.gateway_order as string;
}

export async function syncPayment(order: Order, paymentId?: string) {
  const ref = order.gateway_order;
  if (!ref || order.gateway_mode !== paymentConfig()?.mode) throw new ShopError("Payment unavailable.", 409);
  const id = paymentId || order.gateway_payment;
  const list = id ? [await gateway("payments/" + payRef.parse(id))]
    : (await gateway("orders/" + orderRef.parse(ref) + "/payments")).items;
  if (!Array.isArray(list)) throw new ShopError("Check payment status again shortly.", 503);
  const records = list.map(item => payment.parse(item));
  const amount = due(order);
  if (records.some(p => p.order_id !== ref || p.amount !== amount || p.amount_refunded > amount ||
      (id && p.id !== id) || (order.gateway_payment && p.id !== order.gateway_payment))) {
    throw new ShopError("Payment does not match this order. Contact support.", 409);
  }
  const settled = records.find(p => p.captured && ["captured","refunded"].includes(p.status));
  if (!settled) {
    const pending = records.some(p => p.status !== "failed");
    return { paid: false, pending };
  }
  const sql = db();
  // Never reopen a cancelled order. Record a late capture so the shop can resolve it.
  const [updated] = await sql`UPDATE orders SET
    paid=true, gateway_payment=${settled.id}, paid_at=COALESCE(paid_at,now()),
    refunded_paise=GREATEST(refunded_paise,${settled.amount_refunded}),
    status=CASE WHEN status='Received' THEN 'Confirmed' ELSE status END,
    history=CASE WHEN status='Received' THEN history || jsonb_build_array(
      jsonb_build_object('status','Confirmed','date',now())) ELSE history END,
    revision=revision+CASE WHEN NOT paid OR refunded_paise < ${settled.amount_refunded} THEN 1 ELSE 0 END
    WHERE id=${order.id} AND gateway_order=${ref} AND gateway_mode=${order.gateway_mode}
      AND (gateway_payment IS NULL OR gateway_payment=${settled.id}) AND (subtotal+shipping)*100=${amount}
    RETURNING id`;
  if (!updated) throw new ShopError("Payment needs review. Contact support with your order number.", 409);
  return { paid: true, pending: false };
}
