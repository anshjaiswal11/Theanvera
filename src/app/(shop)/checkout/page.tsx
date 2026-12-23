"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Check, Truck } from "lucide-react";
import { addressSchema, orderItems, readBag, type Address, type Bag } from "@/lib/shop";
import { offer, welcome, welcomeAvailable } from "@/lib/offers";
import { request, useAccount } from "@/lib/client";
import { AddressBlock, AddressFields, Consent, ErrorNote, Summary } from "../Fields";
import { Auth } from "../Auth";
import { pay } from "../Payment";
import { formatNailsPrice } from "@/data/anvera-nails";

export default function Checkout() {
  const { account, busy, error, run, logout } = useAccount();
  const [bag, setBag] = useState<Bag>({});
  const [draft, setDraft] = useState<{address: Address; notes: string; saveAddress: boolean}>();
  const [applyWelcome, setWelcome] = useState(false);
  const [review, setReview] = useState(false);
  const [invalid, setInvalid] = useState("");
  useEffect(() => { setBag(readBag()); }, []);
  const items = orderItems(bag);
  const customer = account?.customer;
  const gateway = account?.payment?.mode ?? null;
  const shipping = account?.payment?.shipping ?? null;
  const eligible = !!customer && welcomeAvailable(account?.orders || [], gateway);
  const coupon = eligible && applyWelcome ? welcome : undefined;
  const { subtotal, promotion, count, percent } = offer(items, coupon);
  const total = subtotal + (shipping ?? 0);
  const payNow = !!gateway && shipping !== null;

  function continueToReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const result = addressSchema.safeParse(Object.fromEntries(data));
    if (!result.success) { setInvalid(result.error.issues[0].message); return; }
    setInvalid("");
    setDraft({ address: result.data, notes: String(data.get("notes") || "").trim(), saveAddress: data.has("save") });
    setReview(true);
    window.scrollTo(0, 0);
  }
  function place(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!payNow || busy) return;
    void run(async () => {
      if (JSON.stringify(readBag()) !== JSON.stringify(bag)) throw new Error("Your bag changed. Reload checkout to review it.");
      const key = "anvera-checkout";
      const requestId = localStorage.getItem(key) || crypto.randomUUID();
      localStorage.setItem(key, requestId);
      const prices = Object.fromEntries(items.map(item => [item.id, item.price]));
      let result: { id: string; identical: boolean };
      try {
        result = await request("orders", { ...draft, requestId, bag, prices, shipping, gateway, coupon, total, accept: true });
      } catch (error) {
        if (error instanceof Error && error.name === "Error" && !error.message.includes("complete that request")) throw error;
        throw new Error("We couldn’t confirm your order. Check My account or retry here with the same bag. This step hasn’t charged you.");
      }
      if (!result.identical) {
        localStorage.removeItem(key);
        throw new Error("Your previous checkout has reference " + result.id + ". Check My account before trying again.");
      }
      localStorage.setItem("anvera-pending-payment", result.id);
      localStorage.removeItem(key);
      try {
        const state = await pay(result.id, total * 100);
        location.replace("/tracking?order=" + result.id + (state.paid ? "" : "&check=1"));
      } catch {
        location.replace("/tracking?order=" + result.id + "&check=1");
      }
    });
  }

  if (!account) return <p role="status">{error || "Opening checkout…"}</p>;
  if (!items.length) return <div className="narrow stack"><h1>Your bag is empty</h1><a href="/#anvera-collection" className="action">Shop nail sets</a></div>;
  const step = !customer ? 0 : review ? 2 : 1;
  return <>
    <div className="page-title"><p className="kicker">Your bag</p><h1>Checkout</h1></div>
    <ol className="steps">{["Account","Delivery","Review"].map((label,i) => <li key={label} aria-current={step === i ? "step" : undefined} className={i <= step ? "active" : ""}><span>{i < step ? <Check size={14} /> : i+1}</span>{label}</li>)}</ol>
    <div className={review ? "columns review-step" : "columns"}>
      {!customer ? account.staff ? <button className="action" onClick={logout}>Sign out of staff mode</button> : <Auth destination="/checkout" /> :
        review && draft ? <form onSubmit={place} className="panel stack">
          <div className="split"><h2>Deliver to</h2><button type="button" className="text-button" onClick={() => setReview(false)}>Edit address</button></div>
          <AddressBlock address={draft.address} /><p>{customer.email}</p>
          {draft.notes && <p>Delivery notes · {draft.notes}</p>}
          <hr /><h2>Payment</h2>
          {gateway === "test" && <strong className="notice">Test mode · No real charges or delivery</strong>}
          {payNow ? <div className="payment-card stack">
            <strong>Razorpay · {formatNailsPrice(total)}</strong>
            <p>Choose UPI, card or net banking in Razorpay. We’ll confirm your order once payment is verified.</p>
            <small>If you close the payment window, you can resume from My account.</small>
          </div> : <p role="alert">Online payment is temporarily unavailable. Your bag is saved. <a href="/checkout">Reload checkout</a> or <a href="/contact">contact us</a>.</p>}
          <p>Read the <a href="/refund-policy" target="_blank">refund and cancellation policy</a>.</p>
          <Consent /><ErrorNote message={error} />
          <button className="action" disabled={busy || !payNow}>{busy ? "Opening Razorpay…" : payNow ?
            "Pay " + formatNailsPrice(total) + " with Razorpay" : "Payment unavailable"}</button>
        </form> : <form onSubmit={continueToReview} className="panel stack">
          <h2>Delivery address</h2>
          <p>Signed in as {customer.email} · <button type="button" className="text-button" onClick={logout}>Sign out</button></p>
          <AddressFields address={draft?.address || customer.address} name={customer.name} />
          <label>Delivery notes (optional)<textarea name="notes" maxLength={300} defaultValue={draft?.notes} rows={2} /></label>
          <label className="check"><input type="checkbox" name="save" defaultChecked={draft?.saveAddress ?? false} /> Save this address to my account</label>
          <ErrorNote message={invalid || error} /><button className="action">Review order</button>
        </form>}
      <aside className="panel stack tinted"><div className="split"><h2>Order summary</h2><a href="/#bag">Edit bag</a></div>
        {count === 1 && (!customer ? <small>Sign in to check your ANVERA5 first-order offer.</small>
          : eligible ? <button type="button" className="action outline" disabled={busy} aria-pressed={applyWelcome}
            onClick={() => setWelcome(!applyWelcome)}>{applyWelcome ? "Remove ANVERA5" : "Apply ANVERA5 · 5% off your first order"}</button>
          : <small>ANVERA5 is already used or reserved. <a href="/tracking">Check pending payments</a></small>)}
        {count >= 2 && <small>Your {percent}% bundle discount is applied automatically. Offers cannot be combined.</small>}
        <Summary net={subtotal} promotion={promotion} items={items} shipping={shipping} /><p className="inline"><Truck size={18} /> Estimated delivery in 7–10 days</p>
        <small>India only. {shipping === 0 ? "Shipping is included in the listed price." : "Review the total before payment."}</small>
      </aside>
    </div>
  </>;
}
