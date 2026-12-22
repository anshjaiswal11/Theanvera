import { useState } from "react";
import { ArrowUpRight, MessageCircle, Phone } from "lucide-react";
import { designStages, orderDate, type CustomNails } from "@/lib/shop";
import { request, type useAccount } from "@/lib/client";

type Actions = ReturnType<typeof useAccount>;

function DesignDetail({ design, actions }: { design: CustomNails; actions: Actions }) {
  const [status, setStatus] = useState<string>(design.status);
  const number = "91" + design.phone;
  const message = "Hi " + design.name + ", this is Anvéra Nails. We received your custom nail request " +
    design.id + ". Can we discuss your design, sizing and preferred delivery date?";
  function save() {
    void actions.run(async () => {
      await request("custom-nails", { id: design.id, revision: design.revision, status }, "PATCH");
      await actions.refresh();
    });
  }
  return <section className="panel stack">
    <div className="split"><h2>{design.name}</h2><strong>{design.status}</strong></div>
    <small>{design.id} · {orderDate(design.created_at)}</small>
    <div className="split">
      <a className="inline" href={"tel:+" + number}><Phone size={16} /> +91 {design.phone}</a>
      <a className="action" href={"https://wa.me/" + number + "?text=" + encodeURIComponent(message)} target="_blank" rel="noreferrer">
        <MessageCircle size={17} /> WhatsApp
      </a>
    </div>
    {design.preferences && <div><strong>Design notes</strong><p style={{ whiteSpace: "pre-wrap" }}>{design.preferences}</p></div>}
    <div className="design-references">
      {(design.has_outfit ? ["design", "outfit"] : ["design"]).map(photo => {
        const src = "/api/custom-nails?id=" + design.id + "&photo=" + photo;
        const title = photo === "design" ? "Nail design" : "Outfit";
        return <a key={photo} href={src} target="_blank" rel="noreferrer">
          <img src={src} alt={title + " reference"} />
          <span className="inline">{title} <ArrowUpRight size={15} /></span>
        </a>;
      })}
    </div>
    <label>Request status
      <select value={status} onChange={e => setStatus(e.target.value)} disabled={actions.busy}>
        {designStages.map(stage => <option key={stage}>{stage}</option>)}
      </select>
    </label>
    <button className="action" type="button" disabled={actions.busy || status === design.status} onClick={save}>
      {actions.busy ? "Saving…" : "Save status"}
    </button>
  </section>;
}

export function DesignInbox({ actions, designs }: { actions: Actions; designs: CustomNails[] }) {
  const [selected, choose] = useState("");
  const [query, search] = useState("");
  const results = designs.filter(d => [d.id, d.name, d.phone, d.status].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  const current = results.find(d => d.id === selected) ?? results[0];
  return <div className="columns">
    <section className="panel stack">
      <div className="split">
        <h2>Custom requests</h2>
        <button className="text-button" disabled={actions.busy} onClick={() => actions.run(actions.refresh)}>Refresh</button>
      </div>
      {designs.length ? <>
        <label>Find a request<input type="search" placeholder="Name, phone, reference or status" value={query} onChange={e => search(e.target.value)} /></label>
        <div className="order-list">
          {results.map(d => <button type="button" className="order-link request-link" key={d.id}
            aria-current={current?.id === d.id} onClick={() => choose(d.id)}>
            <span><strong>{d.name}</strong><small>{d.id} · {orderDate(d.created_at)}</small></span>
            <strong>{d.status}</strong>
          </button>)}
        </div>
        {!current && <p>No matching requests.</p>}
      </> : <p>New design requests will appear here.</p>}
    </section>
    {current && <DesignDetail key={current.id + "-" + current.revision} design={current} actions={actions} />}
  </div>;
}
