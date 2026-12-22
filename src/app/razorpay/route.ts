import { randomBytes } from "node:crypto";
import { db } from "@/lib/server";
import { paymentConfig, readTicket, due, syncPayment, checkSignature, payRef } from "@/lib/razorpay";
import type { Order } from "@/lib/shop";

const shop = "https://theanvera.in";
const host = "www.theanvera.in";
const tracking = (id?: string) => Response.redirect(shop + "/tracking" + (id ? "?order=" + id : ""), 303);

export async function GET() { return tracking(); }

// The customer remains signed in on the apex. No shared-domain cookies are needed.
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (request.headers.get("host") !== host || (origin !== shop && origin !== "https://" + host) ||
      paymentConfig()?.mode !== "live" || Number(request.headers.get("content-length")) > 4096 ||
      !request.headers.get("content-type")?.startsWith("application/x-www-form-urlencoded")) {
    return new Response(null, { status: 403 });
  }
  const data = new URLSearchParams(await request.text());
  const result = origin === "https://" + host;
  const ticket = result ? null : readTicket(data.get("ticket") || "");
  const id = result ? data.get("id") : ticket?.id;
  if (!id || !/^AN-[A-F0-9]{16}$/.test(id)) return tracking();
  try {
    const sql = db();
    const [row] = await sql`SELECT o.*, c.email FROM orders o JOIN customers c ON o.customer_id=c.id
      WHERE o.id=${id} AND o.gateway_mode='live' AND o.gateway_order IS NOT NULL`;
    if (!row || row.paid) return tracking(id);
    const order = row as Order;
    if (result) {
      const paymentId = payRef.safeParse(data.get("razorpay_payment_id"));
      if (paymentId.success && data.get("razorpay_order_id") === order.gateway_order &&
          checkSignature(order.gateway_order + "|" + paymentId.data, data.get("razorpay_signature") || "",
            process.env.RAZORPAY_KEY_SECRET)) {
        await syncPayment(order, paymentId.data);
      }
      return tracking(id);
    }
    if (!ticket || ticket.ref !== order.gateway_order || ticket.amount !== due(order) ||
        !["Confirmed", "Received"].includes(order.status) ||
        (order.claim && !["Declined", "Resolved"].includes(order.claim.status))) return tracking(id);
    const nonce = randomBytes(18).toString("base64");
    const settings = JSON.stringify({
      key: process.env.RAZORPAY_KEY_ID, amount: ticket.amount, currency: "INR",
      order_id: ticket.ref, name: "Anvéra Nails", description: "Order " + id,
      theme: { color: "#57253b" },
      prefill: { name: order.address.name, email: order.email, contact: "+91" + order.address.phone },
    }).replace(/</g, "\\u003c");
    return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Secure payment | Anvéra Nails</title>
<style>
body{margin:0;min-height:100dvh;display:grid;place-items:center;background:#fff7f4;color:#482535;font:16px/1.6 system-ui}
main{padding:30px;text-align:center;max-width:420px}h1{font:38px Georgia,serif}a{color:inherit}
button{background:#57253b;color:white;padding:15px 32px;font:inherit;border:none;border-radius:5px;cursor:pointer}
button:disabled{opacity:.65}small{letter-spacing:.1em}
</style></head><body><main>
<small>THE ANVÉRA’S NAIL</small><h1>Secure payment</h1>
<p>Order ${id} · ₹${ticket.amount / 100}</p>
<button disabled>Pay ₹${ticket.amount / 100} with Razorpay</button>
<p role="status">Opening Razorpay…</p>
<a href="${shop}/tracking?order=${id}">Return to your order</a>
</main><script nonce="${nonce}">
const button=document.querySelector('button'), message=document.querySelector('[role=status]');
const back=()=>location.replace(document.querySelector('a').href);
const unavailable=()=>{message.textContent='Could not open Razorpay. Return to your order and check payment status before retrying.'};
const script=document.createElement('script');
script.src='https://checkout.razorpay.com/v1/checkout.js';
const timer=setTimeout(unavailable,15000);
script.onerror=unavailable;
script.onload=()=>{
  clearTimeout(timer);
  button.onclick=()=>{
    let sent=false;
    button.disabled=true;
    try {
      new Razorpay({...${settings},
        handler:result=>{
          sent=true;
          message.textContent='Verifying your payment…';
          const form=document.createElement('form');
          form.method='post';form.action='/razorpay';
          for(const field of ['id','razorpay_payment_id','razorpay_order_id','razorpay_signature']){
            const input=document.createElement('input');
            input.type='hidden';input.name=field;input.value=field==='id'?'${id}':result[field];
            form.appendChild(input);
          }
          document.body.appendChild(form);form.submit();
        },
        modal:{confirm_close:true,ondismiss(){if(!sent)back()}}
      }).open();
      message.textContent='Complete payment in the Razorpay window.';
    } catch { unavailable(); }
  };
  button.disabled=false;button.click();
};
document.head.appendChild(script);
window.addEventListener('pageshow', event=>{if(event.persisted)back()});
</script></body></html>`, { headers: {
      "Content-Type": "text/html; charset=utf-8", "Cache-Control": "private, no-store",
      "Referrer-Policy": "strict-origin-when-cross-origin", "X-Robots-Tag": "noindex",
      "Content-Security-Policy": "frame-ancestors 'none'; base-uri 'none'; script-src 'nonce-" + nonce + "' https://*.razorpay.com",
    } });
  } catch { return tracking(id); }
}
