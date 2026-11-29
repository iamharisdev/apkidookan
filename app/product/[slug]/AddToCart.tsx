"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart";

export default function AddToCart({ id, stock }: { id: string; stock: number }) {
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const { add, wishlist, toggleWish } = useCart();
  const router = useRouter();
  const wished = wishlist.includes(id);

  const addNow = () => { add(id, qty); setAdded(true); setTimeout(() => setAdded(false), 1500); };

  return (
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <div className="flex items-center rounded-xl border-2 border-stone-200 bg-white">
        <button className="h-11 w-11 rounded-l-xl text-lg transition hover:bg-brand-50 disabled:opacity-30" disabled={qty <= 1} onClick={() => setQty(qty - 1)} aria-label="Decrease">−</button>
        <span key={qty} className="w-10 animate-pop text-center font-bold">{qty}</span>
        <button className="h-11 w-11 rounded-r-xl text-lg transition hover:bg-brand-50 disabled:opacity-30" disabled={qty >= stock} onClick={() => setQty(qty + 1)} aria-label="Increase">+</button>
      </div>
      <button disabled={!stock} onClick={addNow} className={`btn-primary min-w-[150px] py-3 ${added ? "!from-green-500 !to-green-700" : ""}`}>
        {added ? "✓ Added to cart" : "🛒 Add to cart"}
      </button>
      <button disabled={!stock} onClick={() => { add(id, qty); router.push("/checkout"); }} className="btn-outline py-3">Buy now</button>
      <button onClick={() => toggleWish(id)} aria-label="Wishlist"
        className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-stone-200 bg-white text-xl transition hover:scale-110 hover:border-red-200">
        <span key={String(wished)} className="animate-pop">{wished ? "❤️" : "🤍"}</span>
      </button>
    </div>
  );
}
