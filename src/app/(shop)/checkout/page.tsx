"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Check, Truck } from "lucide-react";
import { addressSchema, bagStorageKey, orderItems, readBag, type Address, type Bag } from "@/lib/shop";
import { request, useAccount } from "@/lib/client";
import { AddressBlock, AddressFields, Consent, ErrorNote, Summary } from "../Fields";
import { Auth } from "../Auth";

export default function Checkout() {
  const { account, busy, error, run, logout } = useAccount();
  const [bag, setBag] = useState<Bag>({});
  const [draft, setDraft] = useState<{address: Address; notes: string; saveAddress: boolean}>();
  const [review, setReview] = useState(false);
  const [invalid, setInvalid] = useState("");
  useEffect(() => { setBag(readBag()); }, []);
  const items = orderItems(bag);
  const customer = account?.customer;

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
      const result = await request<{ id: string; identical: boolean }>("orders", { ...draft, requestId, bag, prices, accept: true });
      if (!result.identical) {
        localStorage.removeItem(key);
        throw new Error("Your earlier order " + result.id + " was received. Check My account before placing a new order.");
      }
      if (JSON.stringify(readBag()) === JSON.stringify(bag)) localStorage.removeItem(bagStorageKey);
      localStorage.removeItem(key);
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
          <p>The shop will confirm availability and shipping charges on WhatsApp. Review the final total before you pay. Placing this request won’t charge you.</p>
          <p>Read the <a href="/refund-policy" target="_blank">refund and cancellation policy</a>.</p>
          <Consent /><ErrorNote message={error} />
          <button className="action" disabled={busy}>{busy ? "Saving order…" : "Place order request"}</button>
        </form> : <form onSubmit={continueToReview} className="panel stack">
          <h2>Delivery address</h2>
          <p>Signed in as {customer.email} · <button type="button" className="text-button" onClick={logout}>Sign out</button></p>
          <AddressFields address={draft?.address || customer.address} name={customer.name} />
          <label>Delivery notes (optional)<textarea name="notes" maxLength={300} defaultValue={draft?.notes} rows={2} /></label>
          <label className="check"><input type="checkbox" name="save" defaultChecked={draft?.saveAddress ?? false} /> Save this address to my account</label>
          <ErrorNote message={invalid || error} /><button className="action">Review order</button>
        </form>}
      <aside className="panel stack tinted"><div className="split"><h2>Order summary</h2><a href="/#bag">Edit bag</a></div>
        <Summary items={items} shipping={null} /><p className="inline"><Truck size={18} /> Estimated delivery in 7–10 days</p>
        <small>India only. Shipping is confirmed separately before payment.</small>
      </aside>
    </div>
  </>;
}
