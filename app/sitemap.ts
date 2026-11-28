import type { MetadataRoute } from "next";
import { categories, products } from "@/lib/products";
import { abs } from "@/lib/seo";

// Har deploy par naya banta hai (admin product add/remove kare to bhi update)
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: abs("/"), lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: abs("/shop"), lastModified: now, changeFrequency: "daily", priority: 0.9 },
    ...categories.map((c) => ({ url: abs(`/category/${c.id}`), lastModified: now, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...products.map((p) => ({ url: abs(`/product/${p.slug}`), lastModified: now, changeFrequency: "weekly" as const, priority: 0.7 })),
    { url: abs("/faq"), lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: abs("/about"), lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: abs("/contact"), lastModified: now, changeFrequency: "monthly", priority: 0.4 },
  ];
}
