import { useEffect, useRef, useState, type FormEvent } from "react";
import { BadgeCheck, Star } from "lucide-react";
import { request } from "@/lib/client";
import { orderDate } from "@/lib/shop";
import styles from "./storefront.module.css";

export type Summary = { count: number; average: number | null };
type Comment = { stars: number; body: string };
type Result = Summary & {
  eligible: boolean;
  signedIn: boolean;
  mine: Comment | null;
  entries: (Comment & { updated_at: string; verified: boolean })[];
};

export function Rating({ summary }: { summary?: Summary }) {
  if (!summary?.count) return null;
  return <span className={styles.rating}>
    <Star size={15} fill="currentColor" aria-hidden="true" />
    <strong aria-label={summary.average + " out of 5"}>{summary.average?.toFixed(1)}</strong>
    <span>({summary.count} {summary.count === 1 ? "review" : "reviews"})</span>
  </span>;
}

export function Reviews({ id, onRated, focus }: {
  id: string; onRated: (summary: Summary) => void; focus: boolean;
}) {
  const section = useRef<HTMLElement>(null);
  const [data, setData] = useState<Result>();
  const [stars, setStars] = useState(0);
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const path = "reviews?product=" + encodeURIComponent(id);

  useEffect(() => {
    let current = true;
    setError("");
    request<Result>(path).then(result => {
      if (!current) return;
      setData(result);
      setStars(result.mine?.stars || 0);
      setBody(result.mine?.body || "");
      setEditing(focus && result.eligible);
      if (focus) requestAnimationFrame(() => section.current?.scrollIntoView({ block: "start" }));
    }).catch(() => { if (current) setError("Reviews couldn’t load."); });
    return () => { current = false; };
  }, [path, attempt, focus]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!stars) { setError("Choose a star rating first."); return; }
    setBusy(true);
    setError("");
    try {
      await request("reviews", { product: id, stars, body });
      const fresh = await request<Result>(path);
      setData(fresh);
      onRated({ count: fresh.count, average: fresh.average });
      setEditing(false);
      setSaved(true);
    } catch (err) { setError(err instanceof Error ? err.message : "Please try again."); }
    finally { setBusy(false); }
  }

  async function more() {
    if (!data) return;
    setBusy(true);
    setError("");
    try {
      const next = await request<Result>(path + "&offset=" + data.entries.length);
      setData({ ...next, entries: [...data.entries, ...next.entries] });
    } catch { setError("Couldn’t load more reviews. Please try again."); }
    finally { setBusy(false); }
  }

  return <section ref={section} className={styles.reviews} aria-label="Customer reviews">
    <div className={styles.reviewHeading}>
      <h3>Customer reviews</h3>
      <Rating summary={data} />
    </div>
    {!data && (error
      ? <button type="button" className={styles.textLink} onClick={() => setAttempt(attempt + 1)}>Retry</button>
      : <p>Loading reviews…</p>)}
    {data && <>
      {!data.count && <p>No reviews yet. {data.eligible ? "Be the first to share your experience." : "Buyers can review this set after delivery."}</p>}
      {!data.signedIn && <a href="/tracking" className={styles.textLink}>Sign in to review a delivered order</a>}
      {data.eligible && !editing && <button type="button" className={styles.textLink}
        onClick={() => { setEditing(true); setSaved(false); }}>{data.mine ? "Edit your review" : "Write a review"}</button>}
      {saved && <p role="status">Your review is published.</p>}
      {editing && <form className={styles.reviewForm} onSubmit={submit}>
        <div role="group" aria-label="Your rating" className={styles.pickStars}>
          {[1,2,3,4,5].map(n => <button type="button" key={n} aria-label={n + (n === 1 ? " star" : " stars")}
            aria-pressed={stars === n} onClick={() => setStars(n)}>
            <Star size={23} fill={n <= stars ? "currentColor" : "none"} />
          </button>)}
          {stars > 0 && <span>{stars} / 5</span>}
        </div>
        <label>How did the set look and fit?
          <textarea required minLength={5} maxLength={800} value={body} onChange={e => setBody(e.target.value)} />
        </label>
        <small>Published as “Verified buyer”. Please leave out personal details.</small>
        <button className={styles.primary} disabled={busy}>{busy ? "Saving…" : "Publish review"}</button>
      </form>}
      {data.entries.map((entry, index) => <article className={styles.comment} key={index}>
        <div><span aria-label={entry.stars + " out of 5 stars"}>{"★".repeat(entry.stars)}{"☆".repeat(5 - entry.stars)}</span>
        {entry.verified ? <><BadgeCheck size={16} /> Verified buyer</> : "Shared with the shop"}
        <time>{orderDate(entry.updated_at)}</time></div>
        <p>{entry.body}</p>
      </article>)}
      {data.entries.length < data.count && <button type="button" className={styles.textLink} disabled={busy} onClick={more}>Show more reviews</button>}
    </>}
    {error && <p role="alert">{error}</p>}
  </section>;
}
