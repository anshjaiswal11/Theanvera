"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Check, ChevronRight, MessageCircle } from "lucide-react";
import { bagStorageKey, decisions, orderDate, orderItems, readBag, reasons, stages, type Customer, type Order } from "@/lib/shop";
import { request, useAccount } from "@/lib/client";
import { AddressBlock, AddressFields, ErrorNote, orderChat, Summary } from "./Fields";
import { Auth } from "./Auth";
import { OfflineReviews } from "./OfflineReviews";
import { DesignInbox } from "./DesignInbox";
import { PaymentPanel } from "./Payment";

type View = "account" | "tracking" | "refund" | "staff" | "login" | "signup";
type Actions = ReturnType<typeof useAccount>;
const headings = {
  account: "My account", tracking: "Track your order", refund: "Refunds & cancellations",
  staff: "Manage orders", login: "Welcome back", signup: "Create an account",
};

function AddressBook({ customer, actions }: { customer: Customer; actions: Actions }) {
  const [editing, setEditing] = useState(false);
  function save(address: object | null) {
    void actions.run(async () => {
      await request("account", { action: "address", address });
      await actions.refresh();
      setEditing(false);
    });
  }
  return (
    <div className="panel stack">
      <h2>Delivery address</h2>
      {editing ? <form className="stack" onSubmit={e => {
        e.preventDefault();
        save(Object.fromEntries(new FormData(e.currentTarget)));
      }}>
        <AddressFields address={customer.address} name={customer.name} />
        <ErrorNote message={actions.error} />
        <button disabled={actions.busy} className="action">Save address</button>
        <button type="button" className="text-button" onClick={() => setEditing(false)}>Cancel</button>
      </form> : <>
        {customer.address ? <AddressBlock address={customer.address} /> : <p>Save a delivery address for your next checkout.</p>}
        <div className="split">
          <button className="text-button" onClick={() => setEditing(true)}>{customer.address ? "Edit address" : "Add address"}</button>
          {customer.address && <button className="text-button" disabled={actions.busy} onClick={() => save(null)}>Remove</button>}
        </div>
      </>}
    </div>
  );
}

function ClaimForm({ order, actions }: { order: Order; actions: Actions }) {
  const canCancel = ["Received","Confirmed","Packed"].includes(order.status);
  if (order.status === "Cancelled" && !order.paid) return <p>This order was cancelled before payment.</p>;
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    void actions.run(async () => {
      await request("orders", { ...data, id: order.id }, "PATCH");
      await actions.refresh();
    });
  }
  return <form className="panel stack" onSubmit={submit}>
    <h2>How can we help?</h2>
    <label>Reason<select name="reason" defaultValue="" required><option value="" disabled>Select a reason</option>
      {reasons.filter(r => canCancel || r !== "Cancel before dispatch").map(r => <option key={r}>{r}</option>)}
    </select></label>
    <label>What happened?<textarea rows={4} minLength={5} maxLength={1000} name="details" required placeholder="Tell us which set is affected and what you’d like us to do." /></label>
    <small>Keep card details, UPI PINs and passwords private. You can share photos separately with support.</small>
    <ErrorNote message={actions.error} />
    <button disabled={actions.busy} className="action">Submit request</button>
  </form>;
}

function StaffForm({ order, actions }: { order: Order; actions: Actions }) {
  const [saved, setSaved] = useState(false);
  const next = order.status === "Cancelled" || (order.gateway_mode && (!order.paid || order.refunded_paise > 0))
    ? null : stages[stages.indexOf(order.status) + 1];
  function update(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSaved(false);
    void actions.run(async () => {
      await request("orders", {
        ...Object.fromEntries(data), id: order.id, revision: order.revision, paid: order.paid || data.has("paid"),
        shipping: data.get("shipping") === "" ? null : Number(data.get("shipping")),
      }, "PATCH");
      await actions.refresh();
      setSaved(true);
    });
  }
  return <form onSubmit={update} className="panel stack" onChange={() => setSaved(false)}>
    <h2>Update order</h2>
    <div className="fields" key={order.revision}>
      <label>Order status<select name="status" defaultValue={order.status}>
        <option>{order.status}</option>{next && <option>{next}</option>}
        {["Received","Confirmed","Packed"].includes(order.status) && <option>Cancelled</option>}
      </select></label>
      <label>Shipping in ₹<input type="number" name="shipping" min={0} max={10000} readOnly={order.paid || !!order.gateway_order || (!!order.gateway_mode && order.shipping !== null)} defaultValue={order.shipping ?? ""} /></label>
      <label>Courier<input name="carrier" maxLength={80} defaultValue={order.carrier || ""} /></label>
      <label>Tracking number<input name="tracking" maxLength={100} defaultValue={order.tracking || ""} /></label>
      {!order.gateway_mode && <label className="check wide"><input type="checkbox" name="paid" disabled={order.paid} defaultChecked={order.paid} /> Payment received and verified</label>}
      {order.claim && <label className="wide">Request status<select name="decision" defaultValue={order.claim.status}>
        {decisions.map(d => <option key={d}>{d}</option>)}
      </select></label>}
      <label hidden={!order.claim} className="wide">Reply to customer<textarea name="reply" defaultValue={order.claim?.reply} maxLength={500} /></label>
    </div>
    <small>{order.gateway_mode ? "Only dispatch after Razorpay confirms payment. Issue refunds in Razorpay before recording them here." :
      "Verify funds separately. Updating these records does not collect payments or send refunds."} Customers can see your reply.</small>
    <button disabled={actions.busy} className="action">Save update</button>
    {saved && <p role="status">Changes saved.</p>}<ErrorNote message={actions.error} />
  </form>;
}

function OrderDetail({ order, view, placed, actions }: { order: Order; view: View; placed: boolean; actions: Actions }) {
  const cancelled = order.status === "Cancelled";
  const unpaid = !!order.gateway_mode && !order.paid && !cancelled;
  return <div className="stack">
    {placed && !unpaid && <div role="status" className="notice"><Check size={19} /> {cancelled ? "Order cancelled" : order.paid ? "Order confirmed" : "Order saved"} · {order.id}</div>}
    {order.gateway_mode && <PaymentPanel order={order} staff={view === "staff"} enabled={actions.account?.payment?.mode === order.gateway_mode} />}
    <section className="panel stack">
      <div className="split"><h2>{unpaid ? "Checkout details" : order.status}</h2><small>{orderDate(order.created_at)}</small></div>
      <strong>{order.id}</strong>
      {!unpaid && <ol className="timeline">{(cancelled ? order.history.map(h => h.status) : stages).map(stage => {
        const record = order.history.find(h => h.status === stage);
        return <li key={stage} className={record ? "done" : ""}><span>{record && <Check size={12} />}</span>{stage}{record && <small>{orderDate(record.date)}</small>}</li>;
      })}</ol>}
      {order.tracking && <p>Courier · {order.carrier}<br />Tracking number · <strong>{order.tracking}</strong></p>}
      {!cancelled && order.status !== "Delivered" && <p>Estimated delivery in 7–10 days after confirmation.</p>}
      <Summary net={order.subtotal} promotion={order.promotion} items={order.items} shipping={order.shipping} />
      {order.status === "Delivered" && view === "tracking" && (
        <div className="stack">
          {order.items.map(item => <a key={item.id} href={"/#review/" + item.id}>Review {item.name}</a>)}
        </div>
      )}
      {!order.gateway_mode && <p>Payment · {order.claim?.status === "Refund issued" ? "Refund issued" : order.paid ? "Received" : cancelled ? "No payment due" : "Awaiting confirmation"}</p>}
      {(!order.gateway_mode || order.shipping === null) && !order.paid && !cancelled && view !== "staff" && <a className="action" href={orderChat(order)} target="_blank" rel="noreferrer"><MessageCircle size={17} /> Confirm on WhatsApp</a>}
      <details open={view === "staff"}><summary>Delivery details</summary><AddressBlock address={order.address} /><p>{order.email}</p><p>{order.notes}</p></details>
      {order.claim ? <div className="notice stack">
        <strong>Request · {order.claim.status}</strong><span>{order.claim.reason} · {orderDate(order.claim.date)}</span>
        <p>{order.claim.details}</p>{order.claim.reply && <p>Shop reply · {order.claim.reply}</p>}
        <a href="/contact">Contact support</a>
      </div> : view === "tracking" && (!cancelled || order.paid) && <a href={"/refund?order=" + order.id}>Request a refund or cancellation</a>}
    </section>
    {view === "refund" && !order.claim && <ClaimForm order={order} actions={actions} />}
    {view === "staff" && <StaffForm order={order} actions={actions} />}
  </div>;
}

export function Orders({ view, selected, placed }: { view: View; selected?: string; placed?: boolean }) {
  const actions = useAccount();
  const { account, busy, error, logout } = actions;
  const [query, setQuery] = useState("");
  const staff = view === "staff";
  useEffect(() => {
    if (!account?.customer) return;
    const id = localStorage.getItem("anvera-pending-payment");
    const paid = account.orders.find(order => order.id === id && order.paid);
    if (!paid) return;
    // Never clear a different bag that was edited in another tab.
    const items = orderItems(readBag());
    if (items.length === paid.items.length && items.every(item =>
      paid.items.some(p => p.id === item.id && p.quantity === item.quantity))) {
      localStorage.removeItem(bagStorageKey);
    }
    localStorage.removeItem("anvera-pending-payment");
  }, [account]);
  const [showDesigns, setShowDesigns] = useState(false);
  const profile = ["account","signup","login"].includes(view);
  const destination = profile ? "/account" : "/" + view + (selected ? "?order=" + encodeURIComponent(selected) : "");
  if (!account) return <p role="status">{error || "Loading…"}</p>;
  if ((staff && !account.staff) || (!staff && !account.customer)) {
    if (account.customer || account.staff) return <div className="narrow stack"><h1>Switch account</h1>
      <p>Sign out to switch between the shop and staff area.</p><button className="action" onClick={logout}>Sign out</button></div>;
    return <div className="auth-layout">
      <div className="stack">
        <p className="kicker">The Anvéra’s Nail</p><h1>{headings[view]}</h1>
        {!staff && <p>Sign in to see your orders, manage delivery details and follow refund requests.</p>}
        {view === "refund" && <a href="/refund-policy">Read our refund policy</a>}
        {["tracking","refund"].includes(view) && <p>Ordered directly on WhatsApp? <a href="/contact">Contact the shop</a> with your order details.</p>}
      </div>
      <Auth destination={destination} initial={staff ? "staff" : view === "signup" ? "signup" : "login"} />
    </div>;
  }
  const { customer, orders, designs = [] } = account;
  const newDesigns = designs.filter(d => d.status === "New").length;
  const current = selected ? orders.find(o => o.id === selected) : orders[0];
  const results = orders.filter(o => [o.id, o.email, o.status, o.claim?.status].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  return <>
    <div className="split page-title">
      <div><p className="kicker">{staff ? "Staff area" : customer?.email}</p>
        <h1>{staff && showDesigns ? "Custom nails" : profile ? "Hello, " + customer?.name : headings[view]}</h1>
      </div>
      <button className="text-button" onClick={logout} disabled={busy}>Sign out</button>
    </div>
    {staff && <div className="tabs staff-tabs" role="group" aria-label="Manage shop">
      <button type="button" aria-pressed={!showDesigns} onClick={() => setShowDesigns(false)}>Orders</button>
      <button type="button" aria-pressed={showDesigns} onClick={() => setShowDesigns(true)}>
        Custom nails{newDesigns > 0 && " (" + newDesigns + " new)"}
      </button>
    </div>}
    {error && <ErrorNote message={error} />}
    {staff && showDesigns ? <DesignInbox actions={actions} designs={designs} /> :
    <div className={placed ? "columns show-receipt" : "columns"}>
      <div className="stack">
        <section className="panel stack">
          <div className="split"><h2>{staff ? "All orders" : "Your orders"}</h2><button className="text-button" disabled={busy} onClick={() => actions.run(actions.refresh)}>Refresh</button></div>
          {orders.length ? <>
            <label>Find an order<input type="search" placeholder={staff ? "Number, email or status" : "Order number or status"} value={query} onChange={e => setQuery(e.target.value)} /></label>
            {!results.length && <p>No matching orders.</p>}
            <div className="order-list">{results.map(o => <a className="order-link" key={o.id} aria-current={!profile && o.id === current?.id ? "true" : undefined} href={`/${profile ? "tracking" : view}?order=${o.id}`}>
              <div><strong>{o.id}</strong><small>{orderDate(o.created_at)} · {o.gateway_mode && !o.paid && o.status !== "Cancelled" ? "Unpaid checkout" : o.status}</small>
                {o.gateway_mode && <small>{o.gateway_mode === "test" && "Test · "}{o.refunded_paise ? "Refund recorded" : o.paid ? "Paid" : o.status === "Cancelled" ? "Cancelled" : o.shipping === null ? "Quote pending" : "Payment pending"}</small>}
                {o.claim && <small>Request · {o.claim.status}</small>}</div><ChevronRight size={17} />
            </a>)}</div>
          </> : <p>{staff ? "Orders will appear here." : "Your orders will appear here after checkout."}</p>}
          {!staff && <a href="/#anvera-collection">Shop the collection</a>}
        </section>
        {staff && <OfflineReviews />}
        {view === "refund" && <a href="/refund-policy">Refund and cancellation policy</a>}
      </div>
      {profile && customer ? <AddressBook customer={customer} actions={actions} /> :
        current ? <OrderDetail key={current.id} order={current} view={view} placed={!!placed} actions={actions} /> :
        <div className="panel stack"><h2>{selected ? "Order unavailable" : "Need help?"}</h2>
          <p>Check the order number and sign in with the account used at checkout. For WhatsApp orders, contact the shop.</p><a href="/contact">Contact support</a></div>}
    </div>}
  </>;
}
