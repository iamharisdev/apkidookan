// Approved reviews — lib/reviews.json (site par dikhte hain). Admin /admin/reviews se approve karta hai.
import data from "./reviews.json";
import type { Product } from "./products";

export type Review = {
  id: string;
  productId: string; // "" = poori dukaan ka review
  name: string;
  city?: string;
  rating: number; // 1–5
  text: string;
  date: string; // ISO
};

export const reviews: Review[] = (data as unknown as Review[]).slice().sort((a, b) => b.date.localeCompare(a.date));

export const reviewsFor = (productId: string) => reviews.filter((r) => r.productId === productId);

/** Asli reviews hon to unka average; warna admin ki di hui rating */
export function ratingOf(p: Product) {
  const list = reviewsFor(p.id);
  if (!list.length) return { rating: p.rating, count: p.reviews };
  return { rating: list.reduce((s, r) => s + r.rating, 0) / list.length, count: list.length };
}

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" });
