import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "custom-nails", "privacy-policy", "terms-and-conditions", "refund-policy", "shipping-policy", "contact"].map(path => ({
    url: "https://theanvera.in/" + path,
    changeFrequency: path ? "monthly" : "weekly",
    priority: path ? 0.5 : 1,
  }));
}
