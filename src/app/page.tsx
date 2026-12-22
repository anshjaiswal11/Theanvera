import type { Metadata } from "next";
import { nailSets, startingPrice } from "@/data/anvera-nails";
import { brand, ItemList, organization, origin, Schema } from "./seo";
import Storefront from "./Storefront";

const title = "Buy Press-On Nails Online in India from " + startingPrice + " | Anvéra Nails";
const description = `Shop press-on nails in India from ${startingPrice}. Explore bridal nail art, French tips and polka dots, or upload your outfit for a custom design. Delivery in 7–10 days.`;
const image = "/anvera-nails/ribbon-rouge-on-hand.webp";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/" },
  verification: { google: "TxMHB2js5-CrRBc-wL_Gep6lG91J1ogP34EbeCdrtEs" },
  robots: { index: true, follow: true, "max-image-preview": "large" },
  openGraph: { title, description, url: "/", siteName: "The Anvéra’s Nail", images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

export default function AnveraNailsPage() {
  return <>
    <Schema data={organization} />
    <Schema data={{ "@type": "WebSite", name: brand, alternateName: "The Anvera", url: origin + "/" }} />
    <ItemList sets={nailSets} title="Press-on nails in India" />
    <Storefront />
  </>;
}
