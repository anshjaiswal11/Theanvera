import { notFound } from "next/navigation";
import { nailSets, formatNailsPrice } from "@/data/anvera-nails";
import { collectionPath, collections, findSet, guidePath } from "@/data/collections";
import { getGuide } from "@/data/guides";
import { Crumbs, ItemList, meta } from "@/app/seo";
import { Shelf } from "../../Cards";

type Props = { params: { slug: string } };
export const generateStaticParams = () => collections.map(({slug}) => ({slug}));
function collection(slug: string) {
  return collections.find(c => c.slug === slug) ?? notFound();
}
export function generateMetadata({ params }: Props) {
  const c = collection(params.slug);
  return meta(collectionPath(c.slug), c.title + " in India", c.description, findSet(c.cover));
}
export default function Collection({ params }: Props) {
  const c = collection(params.slug);
  const sets = nailSets.filter(p => p.styles.includes(c.filter));
  const min = formatNailsPrice(Math.min(...sets.map(p => p.price)));
  const guide = getGuide(c.guide);
  return <>
    <Crumbs links={[[c.title, collectionPath(c.slug)]]} />
    <ItemList sets={sets} title={c.title} />
    <header className="mast stack">
      <p className="kicker">{sets.length} designs · From {min}</p>
      <h1>{c.title}</h1>
      <p>{c.description}</p>
    </header>
    <Shelf sets={sets} />
    <section className="end-note stack"><p className="kicker">Styling tip</p><p>{c.tip}</p>
      <a href={guidePath(guide.slug)}>{guide.title} →</a>
    </section>
    <nav className="tags" aria-label="Other nail collections">{collections.filter(other => c !== other).map(other =>
      <a href={collectionPath(other.slug)} key={other.slug}>{other.filter}</a>)}</nav>
  </>;
}
