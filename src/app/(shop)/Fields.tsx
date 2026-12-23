import { orderSubtotal, states, type Address, type Order } from "@/lib/shop";
import { nailPhoto, formatNailsPrice as price, nailsWhatsApp } from "@/data/anvera-nails";

export function AddressFields({ address, name }: { address?: Address | null; name: string }) {
  return (
    <div className="fields">
      <label>Full name<input name="name" autoComplete="shipping name" defaultValue={address?.name || name} required minLength={2} maxLength={90} /></label>
      <label>Mobile number<input name="phone" type="tel" inputMode="numeric" autoComplete="shipping tel-national" defaultValue={address?.phone} placeholder="10 digits" pattern="[6-9][0-9]{9}" required maxLength={10} /></label>
      <label className="wide">House, building and street<input name="line" autoComplete="shipping address-line1" defaultValue={address?.line} required minLength={5} maxLength={160} /></label>
      <label>Area or locality<input name="locality" autoComplete="shipping address-line2" defaultValue={address?.locality} required minLength={2} maxLength={100} /></label>
      <label>Landmark (optional)<input name="landmark" defaultValue={address?.landmark} maxLength={100} /></label>
      <label>Town or city<input name="city" autoComplete="shipping address-level2" defaultValue={address?.city} required minLength={2} maxLength={80} /></label>
      <label>PIN code<input name="pin" inputMode="numeric" autoComplete="shipping postal-code" defaultValue={address?.pin} pattern="[1-9][0-9]{5}" required maxLength={6} /></label>
      <label className="wide">State or union territory<select name="state" autoComplete="shipping address-level1" defaultValue={address?.state || ""} required>
        <option value="" disabled>Select a state</option>{states.map(state => <option key={state}>{state}</option>)}
      </select></label>
    </div>
  );
}

export function AddressBlock({ address: a }: { address: Address }) {
  return <address><strong>{a.name}</strong><br />{[a.line,a.locality,a.landmark].filter(Boolean).join(", ")}<br />{a.city}, {a.state} {a.pin}, India<br />+91 {a.phone}</address>;
}

export function Summary({ items, shipping, net, promotion }: { net: number; promotion?: string | null; items: Order["items"]; shipping: number | null }) {
  const subtotal = orderSubtotal(items);
  return (
    <div className="stack summary">
      {items.map(item => <div className="item" key={item.id}>
        <img src={nailPhoto(item.photo)} width="64" height="64" alt="" />
        <div><strong>{item.name}</strong><small>{price(item.price)} × {item.quantity}</small></div>
        <strong>{price(item.price * item.quantity)}</strong>
      </div>)}
      {subtotal > net && <div className="split"><strong>{promotion || "Offer"}</strong><strong>−{price(subtotal - net)}</strong></div>}
      <div className="split"><span>Shipping</span><span>{shipping === null ? "To be confirmed" : shipping === 0 ? "Free" : price(shipping)}</span></div>
      <div className="split amount"><strong>{shipping === null ? "Subtotal" : "Total"}</strong><strong>{price(net + (shipping ?? 0))}</strong></div>
    </div>
  );
}

export function ErrorNote({ message }: { message: string }) {
  return message ? <p role="alert" className="error-note">{message}</p> : null;
}

export function orderChat(order: Order) {
  const lines = order.items.map(i => i.name + " × " + i.quantity);
  const message = ["Hello Anvéra, please check order " + order.id + ".", ...lines, "Subtotal " + price(order.subtotal),
    "Please confirm availability, shipping and payment details."].join("\n");
  return nailsWhatsApp + "?text=" + encodeURIComponent(message);
}

export function Consent() {
  return <label className="check"><input name="accept" type="checkbox" required /><span>I agree to the <a target="_blank" href="/terms-and-conditions">terms and conditions</a> and have read the <a target="_blank" href="/privacy-policy">privacy policy</a>.</span></label>;
}
