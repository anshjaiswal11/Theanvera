import type { MetadataRoute } from "next";
import { nailSets } from "@/data/anvera-nails";
import { collections, collectionPath, productPath, guidePath } from "@/data/collections";
import { guides } from "@/data/guides";
import { absolute } from "./seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/custom-nails", "/privacy-policy", "/terms-and-conditions", "/refund-policy", "/shipping-policy", "/contact",
    "/blog", ...guides.map(g => guidePath(g.slug)), ...collections.map(c => collectionPath(c.slug)),
    ...nailSets.map(p => productPath(p.id)),
  ].map(path => ({ url: absolute(path) }));
}
