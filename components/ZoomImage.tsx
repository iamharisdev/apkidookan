"use client";
import { useState } from "react";
import type { Product } from "@/lib/products";
import ProductImage from "./ProductImage";

// Mouse jahan ho, wahan image zoom ho jaye
export default function ZoomImage({ p }: { p: Product }) {
  const [z, setZ] = useState<{ x: number; y: number } | null>(null);
  return (
    <div className="group relative cursor-zoom-in overflow-hidden rounded-3xl border border-stone-200 shadow-soft"
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setZ({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
      }}
      onMouseLeave={() => setZ(null)}>
      <div className="transition-transform duration-200 ease-out"
        style={{ transform: z ? "scale(1.8)" : "scale(1)", transformOrigin: z ? `${z.x}% ${z.y}%` : "center" }}>
        <ProductImage p={p} />
      </div>
      <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-white/80 px-2.5 py-1 text-xs text-stone-600 backdrop-blur transition group-hover:opacity-0">🔍 Zoom ke liye hover karein</span>
    </div>
  );
}
