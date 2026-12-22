import type { Metadata } from "next";
import { nailPhoto, type NailSet } from "@/data/anvera-nails";
import { productPath } from "@/data/collections";

export const origin = "https://theanvera.in";
export const brand = "Anvéra Nails";
export const absolute = (path: string) => new URL(path, origin).href;
export const photo = (set: NailSet) => absolute(nailPhoto(set.photos[0].file));
export const organization = {
  "@type": "OnlineStore", "@id": origin + "/#store", name: brand,
  alternateName: ["The Anvera", "The Anvéra’s Nail", "Anvera Nails"], url: origin + "/",
  logo: absolute("/logo.jpeg"), telephone: "+919026911312", areaServed: "IN",
};

export function meta(path: string, label: string, description: string, cover: NailSet, article = false): Metadata {
  const title = label + " | " + brand;
  const images = [{ url: photo(cover), alt: cover.photos[0].alt }];
  return { title, description, alternates: { canonical: path },
    openGraph: { title, description, url: path, type: article ? "article" : "website", siteName: brand, locale: "en_IN", images },
    twitter: { card: "summary_large_image", title, description, images } };
}

export function Schema({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{
    __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c"),
  }} />;
}

export function ItemList({ sets, title }: { sets: NailSet[]; title: string }) {
  return <Schema data={{ "@type": "ItemList", name: title, itemListElement: sets.map((p,i) => ({
    "@type": "ListItem", position: i+1, url: absolute(productPath(p.id)), name: p.name,
  })) }} />;
}

export function Crumbs({ links }: { links: [string,string][] }) {
  const trail = [["Shop", "/"], ...links];
  return <>
    <Schema data={{ "@type": "BreadcrumbList", itemListElement: trail.map(([name,url],i) => ({
      "@type": "ListItem", position: i+1, name, item: absolute(url),
    })) }} />
    <nav className="crumbs" aria-label="Breadcrumb">
      {trail.map(([name,url], i) => i === trail.length-1 ? <span key={url} aria-current="page">{name}</span> :
        <a key={url} href={url}>{name}</a>)}
    </nav>
  </>;
}
