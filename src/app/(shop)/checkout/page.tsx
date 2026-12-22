"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Check, Truck } from "lucide-react";
import { addressSchema, bagStorageKey, orderItems, orderSubtotal, readBag, type Address, type Bag } from "@/lib/shop";
import { request, useAccount } from "@/lib/client";
import { AddressBlock, AddressFields, Consent, ErrorNote, Summary } from "../Fields";
import { Auth } from "../Auth";
import { pay } from "../Payment";
import { formatNailsPrice } from "@/data/anvera-nails";

export default function Checkout() {
  const { account, busy, error, run, logout } = useAccount();
  const [bag, setBag] = useState<Bag>({});
  const [draft, setDraft] = useState<{address: Address; notes: string; saveAddress: boolean}>();
  const [review, setReview] = useState(false);
  const [invalid, setInvalid] = useState("");
  useEffect(() => { setBag(readBag()); }, []);
  const items = orderItems(bag);
  const customer = account?.customer;
  const gateway = account?.payment?.mode ?? null;
  const shipping = account?.payment?.shipping ?? null;
  const total = orderSubtotal(items) + (shipping ?? 0);
  const payNow = gateway && shipping !== null;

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
    void run(async () => {
      if (JSON.stringify(readBag()) !== JSON.stringify(bag)) throw new Error("Your bag changed. Reload checkout to review it.");
      const key = "anvera-checkout";
      const requestId = localStorage.getItem(key) || crypto.randomUUID();
      localStorage.setItem(key, requestId);
      const prices = Object.fromEntries(items.map(item => [item.id, item.price]));
      let result: { id: string; identical: boolean };
      try {
        result = await request("orders", { ...draft, requestId, bag, prices, shipping, gateway, accept: true });
      } catch (error) {
        if (error instanceof Error && error.name === "Error" && !error.message.includes("complete that request")) throw error;
        throw new Error("We couldn’t confirm your order. Check My account or retry here with the same bag. This step hasn’t charged you.");
      }
      if (!result.identical) {
        localStorage.removeItem(key);
        throw new Error("Your earlier order " + result.id + " was received. Check My account before placing a new order.");
      }
      if (JSON.stringify(readBag()) === JSON.stringify(bag)) localStorage.removeItem(bagStorageKey);
      localStorage.removeItem(key);
      if (payNow) {
        try { await pay(result.id, total * 100); }
        catch {
          // The order is already saved. Resume it without creating a second order.
          location.replace("/tracking?placed=" + result.id + "&check=1");
          return;
        }
      }
      location.replace("/tracking?placed=" + result.id);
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
            <p>Choose an available payment method in Razorpay. Your payment details stay with the payment provider.</p>
            <small>If you close the window, resume the same order from My account.</small>
          </div> : <p>We’ll confirm availability and delivery charges before payment. {gateway ?
            "Once the quote is ready, pay with Razorpay from Track order." : "Confirm the final total with the shop on WhatsApp."} Sending a request won’t charge you.</p>}
          <p>Read the <a href="/refund-policy" target="_blank">refund and cancellation policy</a>.</p>
          <Consent /><ErrorNote message={error} />
          <button className="action" disabled={busy}>{busy ? "Please wait…" : payNow ?
            "Pay " + formatNailsPrice(total) + " with Razorpay" : "Place order request"}</button>
        </form> : <form onSubmit={continueToReview} className="panel stack">
          <h2>Delivery address</h2>
          <p>Signed in as {customer.email} · <button type="button" className="text-button" onClick={logout}>Sign out</button></p>
          <AddressFields address={draft?.address || customer.address} name={customer.name} />
          <label>Delivery notes (optional)<textarea name="notes" maxLength={300} defaultValue={draft?.notes} rows={2} /></label>
          <label className="check"><input type="checkbox" name="save" defaultChecked={draft?.saveAddress ?? false} /> Save this address to my account</label>
          <ErrorNote message={invalid || error} /><button className="action">Review order</button>
        </form>}
      <aside className="panel stack tinted"><div className="split"><h2>Order summary</h2><a href="/#bag">Edit bag</a></div>
        <Summary items={items} shipping={shipping} /><p className="inline"><Truck size={18} /> Estimated delivery in 7–10 days</p>
        <small>India only. {shipping === null ? "Shipping is confirmed separately before payment." : "Total includes shipping."}</small>
      </aside>
    </div>
  </>;
}
