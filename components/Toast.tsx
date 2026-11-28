"use client";
import { useCart } from "@/lib/cart";
import { products } from "@/lib/products";

export default function Toast() {
  const { toast, setDrawerOpen, drawerOpen } = useCart();
  if (!toast || drawerOpen) return null;
  const p = toast.productId ? products.find((x) => x.id === toast.productId) : undefined;
  return (
    <div key={toast.key} className="fixed bottom-24 left-1/2 sm:bottom-5 z-50 w-[calc(100%-2rem)] max-w-sm animate-slide-up overflow-hidden rounded-2xl bg-ink text-white shadow-2xl" role="status">
      <div className="flex items-center gap-3 p-3">
        {p && <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-2xl" style={{ background: `hsl(${p.hue} 55% 80%)` }}>{p.icon}</span>}
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">✓ {toast.msg}</p>
          {p && <p className="truncate text-xs text-white/60">{p.name}</p>}
        </div>
        {toast.action === "cart" && (
          <button onClick={() => setDrawerOpen(true)} className="rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold transition hover:bg-white/25">Cart dekhein</button>
        )}
      </div>
      <div className="h-1 animate-progress bg-brand-400" />
    </div>
  );
}
