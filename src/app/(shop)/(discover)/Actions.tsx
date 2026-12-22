"use client";

import { useState } from "react";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { bagStorageKey, readBag } from "@/lib/shop";
import { formatNailsPrice, type NailSet } from "@/data/anvera-nails";
import { Reviews } from "@/app/Reviews";
export { NailGallery } from "@/app/NailGallery";

export function ProductReviews({ id }: { id: string }) {
  return <Reviews id={id} onRated={() => {}} focus={false} />;
}

export function Buy({ set, showBag = false }: { set: NailSet; showBag?: boolean }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  function add(checkout: boolean) {
    if (busy) return;
    const bag = readBag();
    if (bag[set.id] >= 99) { setError("Your bag already has the maximum quantity for this set."); return; }
    try {
      setBusy(true);
      localStorage.setItem(bagStorageKey, JSON.stringify({ ...bag, [set.id]: (bag[set.id] || 0) + 1 }));
      location.assign(checkout ? "/checkout" : "/#bag");
    } catch {
      setBusy(false);
      setError("Allow site storage to add this set to your bag.");
    }
  }
  return <div className="buy">
    <button className="action" disabled={busy} onClick={() => add(true)} aria-label={"Buy now " + set.name + " " + formatNailsPrice(set.price)}>
      Buy now · {formatNailsPrice(set.price)} <ArrowRight size={16} />
    </button>
    {showBag && <button className="action outline" disabled={busy} onClick={() => add(false)}>Add to bag <ShoppingBag size={16} /></button>}
    {error && <p role="alert">{error} <a href="/#bag">View bag</a></p>}
  </div>;
}

const fingers = ["Thumb", "Index", "Middle", "Ring", "Little"];

export function Sizing() {
  const [result, setResult] = useState("");
  const [copied, setCopied] = useState(false);
  return <form className="sizes stack" onChange={() => { setCopied(false); setResult(""); }} onSubmit={async e => {
    e.preventDefault();
    const values = new FormData(e.currentTarget);
    const text = "Nail widths in mm (thumb to little finger)\n" + ["Left","Right"].map(side =>
      side + "  " + fingers.map(f => values.get(side + f)).join(" / ")).join("\n");
    setResult(text);
    try { await navigator.clipboard.writeText(text); setCopied(true); } catch { setCopied(false); }
  }}>
    <h2>Your nail size chart</h2>
    <p>Enter each width in millimetres. These measurements stay on this page. Copy them before leaving.</p>
    <table><thead><tr><th>Finger</th><th>Left (mm)</th><th>Right (mm)</th></tr></thead>
    <tbody>{fingers.map(finger => <tr key={finger}><th scope="row">{finger}</th>
      {["Left","Right"].map(side => <td key={side}><input type="number" step="0.1" min="1" max="40" required
        name={side + finger} aria-label={side + " " + finger + " width in mm"} inputMode="decimal" /></td>)}
    </tr>)}</tbody></table>
    <button className="action">Copy measurements</button>
    {result && <div role="status">{copied ? "Copied. Paste into your design notes." : "Select and copy the measurements below."}
      <p style={{whiteSpace:"pre-line",userSelect:"all"}}>{result}</p></div>}
  </form>;
}
