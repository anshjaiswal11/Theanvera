import type { Metadata } from "next";
import Storefront from "./Storefront";

const title = "The Anvéra’s Nail | Press-on Nail Sets for ₹699";
const description = "Shop Anvéra Nails press-on sets for ₹699 each. Explore floral French tips, gold bows and shimmer finishes with estimated delivery in 7–10 days.";
const image = "/anvera-nails/ribbon-rouge-on-hand.webp";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", siteName: "The Anvéra’s Nail", images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

export default function AnveraNailsPage() {
  return <Storefront />;
}
