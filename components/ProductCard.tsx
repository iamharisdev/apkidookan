"use client";
import Link from "next/link";
import { useState } from "react";
import type { Product } from "@/lib/products";
import { formatPrice } from "@/lib/config";
import { useCart } from "@/lib/cart";
import ProductImage from "./ProductImage";
import Stars from "./Stars";
import { ratingOf } from "@/lib/reviews";

export default function ProductCard({ p }: { p: Product }) {
  const { add, wishlist, toggleWish } = useCart();
  const [added, setAdded] = useState(false);
  const off = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  const wished = wishlist.includes(p.id);
  const out = p.stock === 0;
  const low = !out && p.stock <= 5;
  const stars = ratingOf(p);

  const addToCart = () => {
    add(p.id);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-soft transition duration-300 hover:-translate-y-1.5 hover:border-brand-200 hover:shadow-lift">
      <div className="absolute left-2.5 top-2.5 z-10 flex flex-col gap-1">
        {off > 0 && <span className="rounded-full bg-gradient-to-r from-red-500 to-rose-600 px-2.5 py-0.5 text-xs font-bold text-white shadow">-{off}%</span>}
        {low && <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">Sirf {p.stock} baqi</span>}
        {p.featured && !off && <span className="rounded-full bg-brand-900/80 px-2.5 py-0.5 text-[11px] font-semibold text-white">⭐ Bestseller</span>}
      </div>
      <button onClick={() => toggleWish(p.id)} aria-label={wished ? "Wishlist se hatayein" : "Wishlist mein dalein"}
        className="absolute right-2.5 top-2.5 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow backdrop-blur transition hover:scale-110">
        <span key={String(wished)} className="animate-pop">{wished ? "❤️" : "🤍"}</span>
      </button>

      <div className="relative overflow-hidden">
        <Link href={`/product/${p.slug}`} className="block" tabIndex={-1}>
          <ProductImage p={p} className="transition duration-500 group-hover:scale-110 group-hover:rotate-1" />
        </Link>
        {out && <div className="absolute inset-0 flex items-center justify-center bg-white/60 backdrop-blur-[2px]"><span className="rounded-full bg-ink px-3 py-1 text-xs font-semibold text-white">Out of stock</span></div>}
        {!out && (
          <button onClick={addToCart}
            className="absolute inset-x-3 bottom-3 translate-y-[150%] rounded-xl bg-white/95 py-2 text-sm font-semibold text-brand-800 shadow-lg backdrop-blur transition duration-300 hover:bg-brand-600 hover:text-white group-hover:translate-y-0 max-md:hidden">
            {added ? "✓ Add ho gaya" : "+ Quick add"}
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3.5">
        <Link href={`/product/${p.slug}`} className="line-clamp-2 text-sm font-semibold leading-snug transition hover:text-brand-700">{p.name}</Link>
        <Stars rating={stars.rating} reviews={stars.count} />
        <div className="mt-auto flex items-baseline gap-2 pt-1">
          <span className="text-lg font-extrabold text-brand-700">{formatPrice(p.price)}</span>
          {p.oldPrice && <span className="text-xs text-stone-400 line-through">{formatPrice(p.oldPrice)}</span>}
        </div>
        <button onClick={addToCart} disabled={out} className={`btn mt-1 w-full py-2 md:hidden ${added ? "bg-green-600 text-white" : "bg-brand-600 text-white"}`}>
          {out ? "Out of stock" : added ? "✓ Add ho gaya" : "Add to cart"}
        </button>
      </div>
    </div>
  );
}
