import { notFound } from "next/navigation";
import { formatNailsPrice, nailPhoto, nailSets, relatedSets } from "@/data/anvera-nails";
import { collectionPath, collections, guidePath, productPath } from "@/data/collections";
import { getGuide } from "@/data/guides";
import { absolute, brand, Crumbs, meta, organization, Schema } from "@/app/seo";
import { Buy, NailGallery, ProductReviews } from "../../Actions";
import { Price, Shelf } from "../../Cards";

type Props = { params: { id: string } };
export const generateStaticParams = () => nailSets.map(({id}) => ({id}));
function product(id: string) {
  return nailSets.find(set => set.id === id) ?? notFound();
}
export function generateMetadata({ params }: Props) {
  const set = product(params.id);
  const feature: Record<string, string> = {
    "espresso-stars": "Brown French Tip", "ruby-garland": "Burgundy French Tip",
    "bow-belle": "Polka Dot French Tip", "buttercream-french": "Yellow Almond",
    "ivory-bloom": "3D Floral", "cherry-dots": "Short Polka Dot", "ribbon-rose": "Pink Bow",
  };
  const style = feature[set.id] || (set.styles.includes("Bridal") ? "Bridal" : "");
  return meta(productPath(set.id), [set.name, style, "Press-On Nails"].filter(Boolean).join(" "),
    set.description + " Shop for " + formatNailsPrice(set.price) + " in India. Estimated delivery in 7–10 days.", set);
}

export default function Product({ params }: Props) {
  const set = product(params.id);
  const url = absolute(productPath(set.id));
  const categories = set.styles.map(style => collections.find(c => c.filter === style)!);
  const main = categories[0];
  const guide = getGuide(main.guide);
  const { matches } = relatedSets(set, "All sets");
  return <>
    <Schema data={{ "@type": "Product", name: set.name + " Press-On Nails", sku: set.id, url,
      description: set.description, image: set.photos.map(p => absolute(nailPhoto(p.file))),
      brand: { "@type": "Brand", name: brand }, category: main.title,
      offers: { "@type": "Offer", priceCurrency: "INR", price: set.price, url, seller: organization,
        itemCondition: "https://schema.org/NewCondition", eligibleRegion: "IN" },
    }} />
    <Crumbs links={[[main.title, collectionPath(main.slug)], [set.name, productPath(set.id)]]} />
    <div className="columns product-story">
      <NailGallery product={set} />
      <section className="stack">
        <p className="kicker">{main.title}</p>
        <h1>{set.name}</h1>
        <Price set={set} />
        <p>{set.description}</p>
        <p className="fine">First order? Use ANVERA5 for 5% off one set. Save 10% on two sets or 20% on three or more automatically.</p>
        <Buy set={set} showBag />
        <p className="fine">Free shipping within India. Estimated delivery in 7–10 days after payment confirmation.</p>
        <p><a href="/blog/press-on-nail-size-guide">Check your nail size</a> · <a href={"/custom-nails?set=" + set.id}>Request a custom version</a></p>
        <p className="tags">{categories.map(c => <a key={c.slug} href={collectionPath(c.slug)}>{c.filter}</a>)}</p>
        <ProductReviews id={set.id} />
      </section>
    </div>
    <section className="more"><p className="kicker">You may also like</p><h2>More {main.title.toLowerCase()}</h2><Shelf sets={matches} /></section>
    <a className="read-next" href={guidePath(guide.slug)}>Read the guide · {guide.title} →</a>
  </>;
}
