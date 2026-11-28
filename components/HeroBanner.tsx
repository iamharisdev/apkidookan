"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/products";
import { formatPrice } from "@/lib/config";
import { useCart } from "@/lib/cart";

const AUTOPLAY_MS = 5000;

// Home page ka top banner — admin ke chune hue products (🎯) ka slider
export default function HeroBanner({ items }: { items: Product[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [added, setAdded] = useState<string | null>(null);
  const touchX = useRef<number | null>(null);
  const { add } = useCart();
  const n = items.length;

  const go = useCallback((k: number) => setI(((k % n) + n) % n), [n]);

  useEffect(() => {
    if (paused || n < 2) return;
    const t = setTimeout(() => go(i + 1), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [i, paused, n, go]);

  const p = items[i];
  const off = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  const out = p.stock === 0;
  const detail = p.bannerText || p.description;

  const addToCart = () => {
    add(p.id);
    setAdded(p.id);
    setTimeout(() => setAdded(null), 1500);
  };

  return (
    <section
      className="relative overflow-hidden transition-colors duration-700"
      style={{ background: `linear-gradient(120deg, hsl(${p.hue} 65% 93%), hsl(${p.hue} 50% 84%) 55%, hsl(${(p.hue + 30) % 360} 55% 88%))` }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; setPaused(true); }}
      onTouchEnd={(e) => {
        if (touchX.current !== null) {
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 50) go(dx < 0 ? i + 1 : i - 1);
        }
        touchX.current = null;
        setPaused(false);
      }}
      aria-roledescription="carousel"
      aria-label="Khaas products"
    >
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 animate-blob rounded-full bg-white/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-0 h-96 w-96 animate-blob rounded-full bg-white/30 blur-3xl [animation-delay:-6s]" />

      <div className="container-x relative grid min-h-[480px] items-center gap-6 pb-14 pt-8 md:gap-8 md:grid-cols-[1.1fr_1fr] md:py-16">
        {/* key={p.id} — har slide par animation dobara chale */}
        <div key={p.id} className="order-2 animate-fade-up md:order-1">
          <div className="mb-4 flex flex-wrap gap-2">
            {off > 0 && <span className="rounded-full bg-gradient-to-r from-red-500 to-rose-600 px-3 py-1 text-xs font-bold text-white shadow">{off}% OFF</span>}
            {!out && p.stock <= 5 && <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">⚡ Sirf {p.stock} baqi</span>}
            {out && <span className="rounded-full bg-ink px-3 py-1 text-xs font-semibold text-white">Out of stock</span>}
          </div>
          <h2 className="text-3xl font-extrabold sm:text-4xl leading-[1.1] tracking-tight md:text-5xl lg:text-6xl">{p.name}</h2>
          <p className="mt-3 line-clamp-2 max-w-lg text-stone-700 sm:mt-4 sm:line-clamp-3 sm:text-lg">{detail}</p>
          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-brand-800 sm:text-4xl">{formatPrice(p.price)}</span>
            {p.oldPrice && <span className="text-xl text-stone-500 line-through">{formatPrice(p.oldPrice)}</span>}
          </div>
          {p.oldPrice && <p className="mt-1 text-sm font-semibold text-green-700">Aap bachayenge {formatPrice(p.oldPrice - p.price)}</p>}
          <div className="mt-7 flex flex-wrap gap-3">
            <button onClick={addToCart} disabled={out} className={`btn-primary px-7 py-3.5 text-base ${added === p.id ? "!from-green-500 !to-green-700" : ""}`}>
              {out ? "Out of stock" : added === p.id ? "✓ Cart mein aa gaya" : "🛒 Add to cart"}
            </button>
            <Link href={`/product/${p.slug}`} className="btn border-2 border-ink/80 bg-white/60 px-7 py-3.5 text-base backdrop-blur hover:bg-ink hover:text-white">Details →</Link>
          </div>
        </div>

        <Link key={`img-${p.id}`} href={`/product/${p.slug}`} className="group order-1 mx-auto w-full max-w-[220px] animate-fade-up sm:max-w-sm md:order-2 md:max-w-md" aria-label={p.name}>
          <div className="animate-float">
            <div className="relative flex aspect-square items-center justify-center rounded-[2.5rem] border border-white/70 shadow-lift transition duration-500 group-hover:scale-105 group-hover:rotate-2"
              style={{ background: `linear-gradient(135deg, hsl(${p.hue} 70% 95%), hsl(${p.hue} 50% 74%))` }}>
              <span className="text-[6.5rem] drop-shadow-xl sm:text-[9rem] md:text-[11rem]">{p.icon}</span>
              {off > 0 && (
                <span className="absolute -right-3 -top-3 flex h-14 w-14 rotate-12 sm:h-20 sm:w-20 flex-col items-center justify-center rounded-full bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-lg">
                  <b className="text-base leading-none sm:text-xl">{off}%</b><span className="text-[10px] font-semibold">OFF</span>
                </span>
              )}
            </div>
          </div>
        </Link>
      </div>

      {n > 1 && (
        <>
          <button onClick={() => go(i - 1)} aria-label="Pichla"
            className="absolute left-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-xl shadow-lg backdrop-blur transition hover:scale-110 hover:bg-white md:flex">‹</button>
          <button onClick={() => go(i + 1)} aria-label="Agla"
            className="absolute right-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-xl shadow-lg backdrop-blur transition hover:scale-110 hover:bg-white md:flex">›</button>
          <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-2">
            {items.map((x, k) => (
              <button key={x.id} onClick={() => go(k)} aria-label={`Slide ${k + 1}: ${x.name}`} aria-current={k === i}
                className={`relative h-2.5 overflow-hidden rounded-full bg-ink/20 transition-all duration-300 ${k === i ? "w-10" : "w-2.5 hover:bg-ink/40"}`}>
                {/* chalti hui progress line — agli slide kab aayegi */}
                {k === i && <span key={`${i}-${paused}`} className="absolute inset-y-0 left-0 rounded-full bg-brand-700"
                  style={{ animation: paused ? "none" : `grow ${AUTOPLAY_MS}ms linear forwards`, width: paused ? "100%" : undefined }} />}
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
