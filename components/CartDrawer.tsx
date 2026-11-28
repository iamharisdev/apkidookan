"use client";
import Link from "next/link";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart";
import { products } from "@/lib/products";
import { formatPrice, store } from "@/lib/config";

export default function CartDrawer() {
  const { items, setQty, remove, subtotal, count, drawerOpen, setDrawerOpen } = useCart();
  const pathname = usePathname();
  const close = () => setDrawerOpen(false);

  useEffect(close, [pathname]); // page badle to band
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [drawerOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!drawerOpen) return null;
  const left = store.freeShippingOver - subtotal;
  const pct = Math.min(100, (subtotal / store.freeShippingOver) * 100);

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Cart">
      <div className="absolute inset-0 animate-[fade-up_.2s_ease-out] bg-ink/40 backdrop-blur-sm" onClick={close} />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md animate-slide-in flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <h2 className="text-lg font-bold">Aap ka cart <span className="text-stone-400">({count})</span></h2>
          <button onClick={close} className="flex h-9 w-9 items-center justify-center rounded-full text-xl transition hover:rotate-90 hover:bg-stone-100" aria-label="Band karein">✕</button>
        </div>

        {items.length > 0 && (
          <div className="border-b bg-brand-50 px-5 py-3 text-sm">
            {left > 0 ? <p>Sirf <b>{formatPrice(left)}</b> aur — phir delivery <b>free</b> 🚚</p> : <p className="font-semibold text-green-700">🎉 Mubarak ho! Aap ko free delivery mil gayi</p>}
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-brand-100">
              <div className="h-full rounded-full bg-gradient-to-r from-brand-400 to-green-500 transition-all duration-500" style={{ width: `${pct}%` }} />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
              <span className="animate-float text-6xl">🛒</span>
              <p className="font-semibold">Cart khali hai</p>
              <Link href="/shop" className="btn-primary" onClick={close}>Shopping shuru karein</Link>
            </div>
          ) : (
            <ul className="divide-y">
              {items.map((i) => {
                const p = products.find((x) => x.id === i.id);
                if (!p) return null;
                return (
                  <li key={i.id} className="flex animate-fade-up gap-3 py-4">
                    <Link href={`/product/${p.slug}`} className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl text-3xl"
                      style={{ background: `linear-gradient(135deg, hsl(${p.hue} 60% 88%), hsl(${p.hue} 45% 72%))` }}>{p.icon}</Link>
                    <div className="flex flex-1 flex-col">
                      <Link href={`/product/${p.slug}`} className="line-clamp-2 text-sm font-medium hover:text-brand-700">{p.name}</Link>
                      <p className="text-sm font-bold text-brand-700">{formatPrice(p.price)}</p>
                      <div className="mt-auto flex items-center justify-between">
                        <div className="flex items-center rounded-lg border border-stone-200">
                          <button className="h-8 w-8 transition hover:bg-stone-100" onClick={() => setQty(p.id, i.qty - 1)} aria-label="Kam">−</button>
                          <span key={i.qty} className="w-7 animate-pop text-center text-sm font-semibold">{i.qty}</span>
                          <button className="h-8 w-8 transition hover:bg-stone-100 disabled:opacity-30" disabled={i.qty >= p.stock} onClick={() => setQty(p.id, i.qty + 1)} aria-label="Zyada">+</button>
                        </div>
                        <button onClick={() => remove(p.id)} className="text-xs text-stone-400 transition hover:text-red-600">Hatayein</button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="space-y-3 border-t px-5 py-4">
            <div className="flex justify-between text-lg font-bold"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
            <Link href="/checkout" className="btn-primary w-full py-3" onClick={close}>Checkout →</Link>
            <Link href="/cart" className="block text-center text-sm font-medium text-stone-500 hover:text-brand-700" onClick={close}>Poora cart dekhein</Link>
          </div>
        )}
      </aside>
    </div>
  );
}
