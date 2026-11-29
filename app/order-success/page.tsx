"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { formatPrice } from "@/lib/config";

function Inner() {
  const id = useSearchParams().get("id");
  const [o, setO] = useState<{ name?: string; total?: number; pay?: string } | null>(null);
  useEffect(() => { try { setO(JSON.parse(sessionStorage.getItem("last-order") || "null")); } catch {} }, []);
  return (
    <div className="container-x py-20 text-center">
      <p className="text-6xl">🎉</p>
      <h1 className="mt-4 text-3xl font-bold">Thank you{o?.name ? `, ${o.name}` : ""}!</h1>
      <p className="mt-2 text-stone-600">Your order has been placed.</p>
      <div className="mx-auto mt-6 max-w-sm space-y-1 rounded-xl bg-white p-5 text-sm shadow-sm">
        <p>Order ID: <b>{id}</b></p>
        {o?.total !== undefined && <p>Total: <b>{formatPrice(o.total)}</b></p>}
        {o?.pay && <p>Payment: <b>{o.pay === "cod" ? "Cash on Delivery" : o.pay === "card" ? "Card" : "Mobile Wallet"}</b></p>}
        {o?.pay && o.pay !== "cod" && <p className="text-brand-700">We'll send you payment details on WhatsApp.</p>}
        <p className="pt-2 text-stone-500">We'll call or WhatsApp you shortly to confirm your order. Delivery takes 3–5 working days.</p>
        <p className="text-xs text-stone-400">Keep your Order ID — mention it if you have any questions.</p>
      </div>
      <Link href="/shop" className="btn-primary mt-8">Continue shopping</Link>
    </div>
  );
}
export default function Page() { return <Suspense><Inner /></Suspense>; }
