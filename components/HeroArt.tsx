"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import type { Product } from "@/lib/products";
import { formatPrice } from "@/lib/config";

// Hero ke tiles — mouse ke saath halka sa 3D tilt aur har tile alag raftaar se float
export default function HeroArt({ items }: { items: Product[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState({ x: 0, y: 0 });
  const move = (e: React.MouseEvent) => {
    const r = ref.current!.getBoundingClientRect();
    setT({ x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 });
  };
  return (
    <div ref={ref} onMouseMove={move} onMouseLeave={() => setT({ x: 0, y: 0 })} className="relative [perspective:1000px]">
      <div className="grid grid-cols-3 gap-3 transition-transform duration-300 ease-out sm:gap-4"
        style={{ transform: `rotateY(${t.x * 12}deg) rotateX(${-t.y * 12}deg)` }}>
        {items.slice(0, 6).map((p, i) => (
          <div key={p.id} className="animate-float hover:z-10" style={{ animationDelay: `${i * 0.4}s`, animationDuration: `${4 + (i % 3)}s` }}>
          <Link href={`/product/${p.slug}`} title={p.name}
            className="group relative flex aspect-square items-center justify-center rounded-3xl border border-white/60 shadow-lift transition duration-300 hover:scale-110"
            style={{ background: `linear-gradient(135deg, hsl(${p.hue} 70% 92%), hsl(${p.hue} 50% 76%))` }}>
            <span className="text-4xl drop-shadow transition group-hover:scale-110 sm:text-5xl">{p.icon}</span>
            <span className="pointer-events-none absolute -bottom-2 left-1/2 -translate-x-1/2 translate-y-2 whitespace-nowrap rounded-full bg-ink px-2.5 py-1 text-[11px] font-semibold text-white opacity-0 shadow transition group-hover:translate-y-0 group-hover:opacity-100">
              {formatPrice(p.price)}
            </span>
          </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
