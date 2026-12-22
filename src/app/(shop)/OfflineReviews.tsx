import { useState, type FormEvent } from "react";
import { nailSets } from "@/data/anvera-nails";
import { request } from "@/lib/client";

export function OfflineReviews() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [rows, setRows] = useState(1);

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const scores = fields.getAll("stars");
    const entries = fields.getAll("body").map((body, i) => ({
      stars: Number(scores[i]), body: String(body).trim(),
    }));
    if (entries.some(entry => entry.body.length < 5)) {
      setMessage("Each comment needs at least five characters.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const { added } = await request<{ added: number }>("reviews", {
        product: fields.get("product"), consent: fields.has("consent"), entries,
      });
      setMessage("Published " + added + " of " + entries.length + " reviews. Duplicate comments are skipped.");
      form.reset();
      setRows(1);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Couldn’t save reviews.");
    } finally { setBusy(false); }
  }

  return <details className="panel">
    <summary>Add client reviews</summary>
    <form className="stack" onSubmit={publish}>
      <p>Enter feedback collected directly from customers. These reviews appear as “Shared with the shop” and count towards the average.</p>
      <label>Nail set
        <select required name="product" defaultValue="">
          <option value="" disabled>Choose a set</option>
          {nailSets.map(set => <option key={set.id} value={set.id}>{set.name}</option>)}
        </select>
      </label>
      {Array.from({ length: rows }, (_, i) => <div key={i}>
        <label>Rating {i + 1}
          <select required name="stars" defaultValue="">
            <option value="" disabled>Choose a score</option>
            {[1,2,3,4,5].map(n => <option key={n} value={n}>{n} / 5</option>)}
          </select>
        </label>
        <label>Client comment {i + 1}
          <textarea name="body" minLength={5} maxLength={800} required placeholder="Omit names and contact details" />
        </label>
      </div>)}
      <div className="split">
        {rows < 10 && <button type="button" className="text-button" disabled={busy} onClick={() => setRows(rows + 1)}>Add another review</button>}
        {rows > 1 && <button type="button" className="text-button" disabled={busy} onClick={() => setRows(rows - 1)}>Remove last row</button>}
      </div>
      <label className="check"><input required type="checkbox" name="consent" />I have permission to publish these original comments and scores.</label>
      <button className="action" disabled={busy}>{busy ? "Saving…" : "Publish client reviews"}</button>
      {message && <p role="status">{message}</p>}
    </form>
  </details>;
}
