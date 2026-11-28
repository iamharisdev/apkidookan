"use client";
import Link from "next/link";
import type { Product } from "@/lib/products";
import { formatPrice } from "@/lib/config";
import { useCart } from "@/lib/cart";
import ProductImage from "./ProductImage";
import Stars from "./Stars";

export default function ProductCard({ p }: { p: Product }) {
  const { add, wishlist, toggleWish } = useCart();
  const off = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  const wished = wishlist.includes(p.id);
  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm transition hover:shadow-md">
      {off > 0 && <span className="absolute left-2 top-2 z-10 rounded bg-red-600 px-2 py-0.5 text-xs font-bold text-white">-{off}%</span>}
      <button
        onClick={() => toggleWish(p.id)}
        aria-label="Wishlist"
        className="absolute right-2 top-2 z-10 rounded-full bg-white/90 px-2 py-1 text-sm shadow"
      >
        {wished ? "❤️" : "🤍"}
      </button>
      <Link href={`/product/${p.slug}`} className="block overflow-hidden">
        <ProductImage p={p} className="transition duration-300 group-hover:scale-105" />
      </Link>
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <Link href={`/product/${p.slug}`} className="line-clamp-2 text-sm font-medium hover:text-brand-700">{p.name}</Link>
        <Stars rating={p.rating} reviews={p.reviews} />
        <div className="mt-auto flex items-baseline gap-2">
          <span className="font-bold text-brand-700">{formatPrice(p.price)}</span>
          {p.oldPrice && <span className="text-xs text-stone-400 line-through">{formatPrice(p.oldPrice)}</span>}
        </div>
        <button onClick={() => add(p.id)} disabled={p.stock === 0} className="btn-primary mt-1 w-full py-2">
          {p.stock === 0 ? "Out of stock" : "Add to cart"}
        </button>
      </div>
    </div>
  );
}
