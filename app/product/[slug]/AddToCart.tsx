"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart";

export default function AddToCart({ id, stock }: { id: string; stock: number }) {
  const [qty, setQty] = useState(1);
  const { add, wishlist, toggleWish } = useCart();
  const router = useRouter();
  return (
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <div className="flex items-center rounded-lg border border-stone-300 bg-white">
        <button className="px-3 py-2" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
        <span className="w-8 text-center">{qty}</span>
        <button className="px-3 py-2" onClick={() => setQty(Math.min(stock, qty + 1))}>+</button>
      </div>
      <button disabled={!stock} onClick={() => add(id, qty)} className="btn-primary">Add to cart</button>
      <button disabled={!stock} onClick={() => { add(id, qty); router.push("/checkout"); }} className="btn-outline">Buy now</button>
      <button onClick={() => toggleWish(id)} className="text-2xl" aria-label="Wishlist">{wishlist.includes(id) ? "❤️" : "🤍"}</button>
    </div>
  );
}
