"use client";

import { useEffect, useRef, useState } from "react";
import { ShieldCheck, RefreshCw } from "lucide-react";
import { formatNailsPrice } from "@/data/anvera-nails";
import { request } from "@/lib/client";
import type { Order } from "@/lib/shop";

type State = { paid: boolean; pending: boolean };
type Start = { key: string; order_id: string; amount: number; currency: string; prefill: object };
type Result = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type Checkout = new (options: Start & {
  name: string; description: string; theme: { color: string };
  handler: (result: Result) => void; modal: { ondismiss: () => void; confirm_close: boolean };
}) => { open: () => void };

declare global { interface Window { Razorpay?: Checkout } }

let loading: Promise<void> | undefined;
function loadCheckout() {
  if (window.Razorpay) return Promise.resolve();
  if (!loading) {
    loading = new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      const timer = window.setTimeout(() => reject(new Error("Payment window timed out.")), 15000);
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => { clearTimeout(timer); resolve(); };
      script.onerror = () => { clearTimeout(timer); reject(new Error("Payment window unavailable.")); };
      document.head.appendChild(script);
    }).finally(() => { loading = undefined; });
  }
  return loading;
}

export async function pay(id: string, amount: number): Promise<State> {
  const start = await request<State | Start | { ticket: string; amount: number; currency: string }>("payments", { action: "start", id, amount });
  if ("paid" in start) return start;
  if (start.amount !== amount || start.currency !== "INR") throw new Error("Check your order total.");
  if ("ticket" in start) {
    const form = document.createElement("form");
    form.action = "https://www.theanvera.in/razorpay";
    form.method = "post";
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = "ticket";
    input.value = start.ticket;
    form.appendChild(input);
    document.body.appendChild(form);
    form.submit();
    return new Promise<State>((_, reject) => window.setTimeout(() => reject(new Error("Return to your order to check payment.")), 20000));
  }
  await loadCheckout();
  const Checkout = window.Razorpay;
  if (!Checkout) throw new Error("Could not open Razorpay.");
  return new Promise<State>((resolve, reject) => {
    let returned = false;
    const instance = new Checkout({
      ...start, name: "Anvéra Nails", description: "Order " + id, theme: { color: "#57253b" },
      handler(result) {
        returned = true;
        request<State>("payments", { action: "verify", id, result }).then(resolve, reject);
      },
      modal: { confirm_close: true, ondismiss() {
        if (!returned) resolve({ paid: false, pending: false });
      } },
    });
    instance.open();
  });
}

export function PaymentPanel({ order, staff, enabled }: { order: Order; staff: boolean; enabled: boolean }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const checked = useRef(false);
  const amount = (order.subtotal + (order.shipping ?? 0)) * 100;
  const test = order.gateway_mode === "test";
  const canPay = !staff && !order.paid && (!order.claim || ["Declined","Resolved"].includes(order.claim.status)) && order.shipping !== null &&
    ["Received","Confirmed"].includes(order.status);

  async function processPayment(start: boolean) {
    if (busy) return;
    setBusy(true);
    setMessage(start ? "Opening Razorpay…" : "Checking payment…");
    try {
      const state = start ? await pay(order.id, amount) :
        await request<State>("payments", { id: order.id, action: "check" });
      if (state.paid) {
        if (staff) location.reload();
        else location.replace("/tracking?order=" + order.id);
        return;
      }
      setPending(state.pending);
      setMessage(state.pending ? "Payment is processing. Please check again before retrying." :
        "No payment confirmed yet. If money left your account, check the status before you retry.");
    } catch (error) {
      setMessage(error instanceof Error && error.name === "Error" ? error.message :
        "We couldn’t confirm payment. Check again or contact us with your order number.");
    } finally { setBusy(false); }
  }
  useEffect(() => {
    if (!staff && !order.paid && !order.gateway_order && new URLSearchParams(location.search).has("check")) {
      setMessage("We couldn’t open Razorpay. Your checkout is still unpaid. Retry here or contact the shop.");
    }
    if (enabled && !staff && !order.paid && order.gateway_order && !checked.current) {
      checked.current = true;
      void processPayment(false);
    }
  }, [enabled, staff, order.id, order.paid, order.gateway_order]);

  return <div className="stack payment-card">
    {test && <strong>Test mode · No real money is collected</strong>}
    {order.paid ? <>
      <h2>{order.refunded_paise === amount ? "Payment refunded" : order.refunded_paise ? "Partial refund" :
        order.status === "Cancelled" ? "Payment on cancelled order" : "Payment confirmed"}</h2>
      <strong>{formatNailsPrice(amount / 100)} · Razorpay</strong>
      <small>Payment reference · {order.gateway_payment}</small>
      {order.paid_at && <small>{new Date(order.paid_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST</small>}
      {order.refunded_paise > 0 && <p>Refunded · ₹{(order.refunded_paise / 100).toFixed(2)}</p>}
      {order.status === "Cancelled" && order.refunded_paise < amount && <a href="/contact">Contact support about this payment</a>}
    </> : <strong>{order.status === "Cancelled" ? "Order cancelled" :
      order.shipping === null ? "Awaiting shipping quote" : "Payment pending"}</strong>}
    {!staff && !order.paid && order.status !== "Cancelled" && <p>We’ll confirm your order after payment is verified.</p>}
    {canPay && enabled && <button type="button" className="action" disabled={busy || pending} onClick={() => processPayment(true)}>
      <ShieldCheck size={18} /> Pay {formatNailsPrice(amount / 100)} with Razorpay
    </button>}
    {enabled && (order.gateway_order || canPay) && (!order.paid || staff) &&
      <button type="button" className="text-button" disabled={busy} onClick={() => processPayment(false)}>
        <RefreshCw size={14} /> Check payment status
      </button>}
    {message && <p role="status">{message}</p>}
    {!enabled && canPay && <p>Online payment is temporarily unavailable. Please contact us before paying another way.</p>}
    {!order.paid && !staff && order.status !== "Cancelled" && <a href="/contact">Get help with this order</a>}
  </div>;
}
