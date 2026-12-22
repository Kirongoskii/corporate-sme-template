import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://corporate-sme-template.vercel.app";
  return [
    { url: base, lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
    { url: `${base}/portal`, lastModified: new Date(), changeFrequency: "daily", priority: 0.8 },
    { url: `${base}/admin`, lastModified: new Date(), changeFrequency: "daily", priority: 0.6 },
  ];
}
