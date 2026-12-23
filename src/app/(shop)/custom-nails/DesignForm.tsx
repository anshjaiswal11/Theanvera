"use client";

import { useRef, useState, type FormEvent } from "react";
import { CheckCircle, ImagePlus, MessageCircle, Upload, X } from "lucide-react";
import { request } from "@/lib/client";
import { nailSets, nailPhoto, nailsWhatsApp } from "@/data/anvera-nails";
import { ErrorNote } from "../Fields";

async function preparePhoto(file: File) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 12 * 1024 * 1024) {
    throw new Error("Choose a JPG, PNG or WebP photo up to 12 MB.");
  }
  const image = new Image();
  const url = URL.createObjectURL(file);
  try {
    image.src = url;
    await image.decode();
    const { naturalWidth: width, naturalHeight: height } = image;
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 1800 / Math.max(width, height));
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    if (Math.min(canvas.width, canvas.height) < 64) throw new Error();
    const context = canvas.getContext("2d");
    if (!context) throw new Error();
    context.fillStyle = "white";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.91, 0.82, 0.69, 0.54]) {
      const data = canvas.toDataURL("image/jpeg", quality);
      if (data.startsWith("data:image/jpeg;") && data.length <= 1_600_000) return data;
    }
  } catch {
    throw new Error("We couldn’t read that image. Choose a clear JPG, PNG or WebP photo.");
  } finally { URL.revokeObjectURL(url); }
  throw new Error("Try a smaller photo.");
}

async function cataloguePhoto(file: string) {
  const response = await fetch(nailPhoto(file));
  if (!response.ok) throw new Error("Couldn’t load that set. Please try again.");
  const photo = await response.blob();
  return preparePhoto(new File([photo], "design", { type: photo.type }));
}

type Slot = "design" | "outfit";
type UploadState = { src?: string; busy?: boolean; error?: string };

function PhotoInput({ slot, state, change }: {
  slot: Slot; state: UploadState; change: (next: UploadState) => void;
}) {
  const title = slot === "design" ? "Nail design" : "Outfit";
  const input = useRef<HTMLInputElement>(null);
  async function select(file: File) {
    change({ busy: true });
    try { change({ src: await preparePhoto(file) }); }
    catch (err) { change({ error: err instanceof Error ? err.message : "Please try again." }); }
  }
  return <div className="photo-input">
    <strong>{title} <span>{slot === "design" ? "· Required" : "· Optional"}</span></strong>
    <input type="file" ref={input} aria-label={title + " photo"} accept="image/jpeg,image/png,image/webp" hidden
      onChange={e => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (file) void select(file);
      }} />
    <button type="button" className="photo-choice" onClick={() => input.current?.click()} disabled={state.busy}
      aria-label={(state.src ? "Replace " : "Upload ") + title.toLowerCase() + " photo"}>
      {state.src ? <><img src={state.src} alt={title + " preview"} /><span>Replace</span></>
        : <><ImagePlus size={29} strokeWidth={1.4} />{state.busy ? "Preparing…" : "Upload photo"}</>}
    </button>
    {(state.src || state.error) && <button type="button" className="photo-clear" aria-label={"Remove " + title.toLowerCase() + " photo"}
      onClick={() => change({})}><X size={16} /></button>}
    {state.error && <p role="alert">{state.error}</p>}
  </div>;
}

export function DesignForm({ initial = "" }: { initial?: string }) {
  const [base, setBase] = useState(initial);
  const selected = nailSets.find(set => set.id === base);
  const [photos, setPhotos] = useState<Record<Slot, UploadState>>({ design: {}, outfit: {} });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [reference, setReference] = useState("");
  const key = useRef("");
  const processing = photos.design.busy || photos.outfit.busy;
  function changed() { key.current = ""; setError(""); }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || processing) return;
    if (!selected && !photos.design.src) { setError("Upload your nail design first."); return; }
    if (photos.outfit.error) { setError("Replace or remove the unreadable outfit photo."); return; }
    const form = new FormData(event.currentTarget);
    const phone = String(form.get("phone")).replace(/[\s()-]/g, "").replace(/^(?:\+91|91)(?=\d{10}$)/, "");
    if (!/^[6-9]\d{9}$/.test(phone)) { setError("Enter a valid 10-digit Indian mobile number."); return; }
    const notes = ["shape", "length", "occasion", "date"].map(k => form.get(k) ? k + " · " + form.get(k) : "").filter(Boolean);
    if (selected) notes.unshift("Based on " + selected.name);
    notes.push(String(form.get("preferences") || ""));
    setError("");
    setBusy(true);
    try {
      key.current ||= crypto.randomUUID();
      const result = await request<{ id: string }>("custom-nails", {
        requestKey: key.current, name: form.get("name"), phone, preferences: notes.join("\n").trim(),
        design: selected ? await cataloguePhoto(selected.photos[0].file) : photos.design.src, outfit: photos.outfit.src ?? null, consent: form.has("consent"),
      });
      setBase("");
      setReference(result.id);
      setPhotos({ design: {}, outfit: {} });
      key.current = "";
      requestAnimationFrame(() => document.getElementById("design-sent")?.focus());
    } catch (err) {
      setError(err instanceof Error && err.name === "Error" ? err.message :
        "We couldn’t confirm your request. Check your connection and try again with the same details.");
    } finally { setBusy(false); }
  }

  if (reference) return <div className="stack" id="design-sent" tabIndex={-1} role="status">
    <CheckCircle size={38} />
    <h2>We’ve got your design!</h2>
    <p>Save your reference <strong>{reference}</strong>. Our team will contact you on the number you shared. No payment has been taken.</p>
    <a className="action" target="_blank" rel="noreferrer"
      href={nailsWhatsApp + "?text=" + encodeURIComponent("Hi Anvéra! I’d like to discuss my custom nail request " + reference + ".")}>
      <MessageCircle size={18} /> Discuss on WhatsApp
    </a>
    <button className="text-button" onClick={() => setReference("")}>Send another design</button>
  </div>;

  return <form onSubmit={send} onChange={changed}>
    <fieldset className="stack" disabled={busy}>
      <div><h2>Choose your inspiration</h2><small>JPG, PNG or WebP · Up to 12 MB per photo</small></div>
      <label>Start with
        <select value={base} disabled={!!processing} onChange={e => setBase(e.target.value)}>
          <option value="">Upload my own design</option>
          {nailSets.map(set => <option key={set.id} value={set.id}>{set.name}</option>)}
        </select>
      </label>
      <div className="design-photos">
        {(["design", "outfit"] as const).map(slot => slot === "design" && selected ? <div className="photo-input" key={slot}><strong>{selected.name}</strong><div className="photo-choice"><img src={nailPhoto(selected.photos[0].file)} alt={selected.name} /></div></div> : <PhotoInput key={slot} state={photos[slot]} slot={slot}
          change={next => { changed(); setPhotos(prev => ({ ...prev, [slot]: next })); }} />)}
      </div>
      <div className="fields">
        <label>Your name<input name="name" required autoComplete="name" minLength={2} maxLength={80} pattern=".*\S.*\S.*" /></label>
        <label>WhatsApp number<input type="tel" name="phone" autoComplete="tel" placeholder="+91 98765 43210" required maxLength={20} /></label>
      </div>
      <div className="fields">
        <label>Shape<select name="shape"><option value="">Help me choose</option>{["Almond","Oval","Square","Coffin","Stiletto"].map(v => <option key={v}>{v}</option>)}</select></label>
        <label>Length<select name="length"><option value="">Help me choose</option>{["Short","Medium","Long","Extra long"].map(v => <option key={v}>{v}</option>)}</select></label>
        <label>Occasion (optional)<input name="occasion" maxLength={60} placeholder="Wedding, holiday…" /></label>
        <label>Needed by (optional)<input type="date" name="date" /></label>
      </div>
      <label>Design notes (optional)
        <textarea name="preferences" maxLength={550} rows={3} placeholder="Colours, details to change or measurements in mm…" />
      </label>
      <label className="check"><input name="consent" type="checkbox" required /><span>I have permission to share these photos and agree to be contacted by phone or WhatsApp about this request. <a href="/privacy-policy" target="_blank" rel="noreferrer">Privacy policy</a></span></label>
      <ErrorNote message={error} />
      <button className="action" type="submit" disabled={busy || processing}><Upload size={17} /> {busy ? "Sending design…" : "Request a custom quote"}</button>
    </fieldset>
  </form>;
}
