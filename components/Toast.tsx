"use client";
import { useCart } from "@/lib/cart";
export default function Toast() {
  const { toast } = useCart();
  if (!toast) return null;
  return <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-ink px-4 py-2.5 text-sm text-white shadow-lg">✓ {toast}</div>;
}
