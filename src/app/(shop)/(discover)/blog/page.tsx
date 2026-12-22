import { findSet } from "@/data/collections";
import { guides } from "@/data/guides";
import { Crumbs, meta } from "@/app/seo";
import { JournalCard } from "../Cards";

export const metadata = meta("/blog", "Nail Art Ideas & Press-On Guides",
  "Explore Indian bridal nails, outfit pairings and polka dot designs. Shop each look or use our ten-finger size chart before you order.", findSet(guides[0].cover));

export default function Blog() {
  return <>
    <Crumbs links={[[ "Nail journal", "/blog" ]]} />
    <header className="mast stack">
      <p className="kicker">Anvéra Nails</p><h1>The nail journal</h1>
      <p>Find a manicure for your lehenga, compare details up close and shop the sets in each story.</p>
    </header>
    <div className="journal-grid">{guides.map(g => <JournalCard key={g.slug} guide={g} />)}</div>
    <div className="end-note stack"><h2>Have a photo in mind?</h2>
      <a className="action" href="/custom-nails">Upload your nail design →</a></div>
  </>;
}
