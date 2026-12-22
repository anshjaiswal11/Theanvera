import { checkSignature, paymentConfig, payRef, syncPayment } from "@/lib/razorpay";
import { db } from "@/lib/server";
import type { Order } from "@/lib/shop";

export async function POST(request: Request) {
  const config = paymentConfig();
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return new Response(null, { status: 503 });
  if (Number(request.headers.get("content-length")) > 262144) return new Response(null, { status: 413 });
  const body = Buffer.from(await request.arrayBuffer());
  if (!checkSignature(body, request.headers.get("x-razorpay-signature") ?? "", secret)) {
    return new Response(null, { status: 401 });
  }
  let event;
  try { event = JSON.parse(body.toString("utf8")); }
  catch { return new Response(null, { status: 400 }); }
  const ack = () => Response.json({ ok: true });
  if (!["order.paid","payment.captured","refund.processed"].includes(event?.event)) return ack();
  if (!config) return new Response(null, { status: 503 });
  const entity = event.payload?.payment?.entity;
  const refund = event.payload?.refund?.entity;
  const paymentId = payRef.safeParse(entity?.id || refund?.payment_id);
  if (!paymentId.success) return new Response(null, { status: 400 });
  try {
    const sql = db();
    const [order] = await sql`SELECT * FROM orders WHERE gateway_mode=${config.mode}
      AND (gateway_order=${entity?.order_id ?? null} OR gateway_payment=${paymentId.data})`;
    // Other apps can share this merchant account.
    if (!order) return ack();
    const state = await syncPayment(order as Order, paymentId.data);
    if (!state.paid) return new Response(null, { status: 503 });
    return ack();
  } catch {
    return new Response(null, { status: 503 });
  }
}
