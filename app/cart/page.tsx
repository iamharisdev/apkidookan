"use client";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { products } from "@/lib/products";
import { formatPrice, store } from "@/lib/config";
import Summary from "@/components/Summary";
import ProductImage from "@/components/ProductImage";

export default function CartPage() {
  const { items, setQty, remove, subtotal } = useCart();
  const shipping = subtotal >= store.freeShippingOver || subtotal === 0 ? 0 : store.shippingFee;

  if (!items.length)
    return (
      <div className="container-x py-20 text-center">
        <p className="text-6xl">🛒</p>
        <h1 className="mt-4 text-2xl font-bold">Aapka cart khaali hai</h1>
        <Link href="/shop" className="btn-primary mt-6">Continue shopping</Link>
      </div>
    );

  return (
    <div className="container-x py-8">
      <h1 className="mb-6 text-3xl font-bold">Shopping Cart</h1>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-3">
          {items.map((i) => {
            const p = products.find((x) => x.id === i.id);
            if (!p) return null;
            return (
              <div key={i.id} className="flex gap-4 rounded-xl border border-stone-200 bg-white p-3">
                <Link href={`/product/${p.slug}`} className="w-24 shrink-0 overflow-hidden rounded-lg"><ProductImage p={p} className="[&>span]:text-4xl" /></Link>
                <div className="flex flex-1 flex-col">
                  <Link href={`/product/${p.slug}`} className="font-medium">{p.name}</Link>
                  <span className="text-sm text-stone-500">{formatPrice(p.price)}</span>
                  <div className="mt-auto flex items-center justify-between">
                    <div className="flex items-center rounded-lg border border-stone-300">
                      <button className="px-3 py-1" onClick={() => setQty(p.id, i.qty - 1)}>−</button>
                      <span className="w-8 text-center text-sm">{i.qty}</span>
                      <button className="px-3 py-1" onClick={() => setQty(p.id, i.qty + 1)}>+</button>
                    </div>
                    <span className="font-semibold">{formatPrice(p.price * i.qty)}</span>
                  </div>
                </div>
                <button onClick={() => remove(p.id)} className="self-start text-stone-400 hover:text-red-600" aria-label="Remove">✕</button>
              </div>
            );
          })}
        </div>
        <Summary subtotal={subtotal} shipping={shipping}>
          <Link href="/checkout" className="btn-primary mt-4 w-full">Proceed to checkout</Link>
        </Summary>
      </div>
    </div>
  );
}

