import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: "https://theanvera.in/", changeFrequency: "weekly", priority: 1 }];
}
