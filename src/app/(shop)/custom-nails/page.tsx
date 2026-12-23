import type { Metadata } from "next";
import { LockKeyhole, MessageCircle } from "lucide-react";
import { DesignForm } from "./DesignForm";
import "./design.css";

export const metadata: Metadata = {
  title: "Custom Press-On Nails India | Upload Your Design | Anvéra Nails",
  description: "Send a nail design and an optional outfit photo to Anvéra for a personalised press-on nail quote.",
  alternates: { canonical: "/custom-nails" },
};

export default function CustomNailsPage({ searchParams }: {searchParams: {set?: string}}) {
  return <div className="design-page">
    <section className="design-intro stack">
      <p className="kicker">Anvéra · Custom press-ons</p>
      <h1>Custom nails, <em>your design.</em></h1>
      <p>Customise a collection set or upload a nail look you love. Dressing for a special occasion? Add a photo of your outfit so we can match the colours and details.</p>
      <div className="design-look">
        <img src="/anvera-nails/buttercream-french-on-hand.webp" alt="Buttercream French nails with pastel yellow tips" />
        <img src="/anvera-nails/buttercream-french.webp" alt="The matching press-on set" />
      </div>
      <p className="inline"><MessageCircle size={20} /> We’ll contact you to confirm the design, sizing, price and delivery date before we start.</p>
      <a href="/blog/press-on-nail-size-guide" target="_blank" rel="noreferrer">Measure your nails with our size guide ↗</a>
    </section>
    <section className="design-form panel stack" aria-label="Request custom nails">
      <DesignForm initial={searchParams.set} />
      <small className="design-private"><LockKeyhole size={15} /> Only our shop team can access submitted photos. Please crop out faces and personal details.</small>
    </section>
  </div>;
}
