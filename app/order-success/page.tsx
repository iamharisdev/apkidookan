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
      <h1 className="mt-4 text-3xl font-bold">Shukriya{o?.name ? `, ${o.name}` : ""}!</h1>
      <p className="mt-2 text-stone-600">Aapka order place ho gaya hai.</p>
      <div className="mx-auto mt-6 max-w-sm space-y-1 rounded-xl bg-white p-5 text-sm shadow-sm">
        <p>Order ID: <b>{id}</b></p>
        {o?.total !== undefined && <p>Total: <b>{formatPrice(o.total)}</b></p>}
        {o?.pay && <p>Payment: <b>{o.pay === "cod" ? "Cash on Delivery" : o.pay === "card" ? "Card" : "Mobile Wallet"}</b></p>}
        {o?.pay && o.pay !== "cod" && <p className="text-brand-700">Payment ki details hum WhatsApp par bhejenge.</p>}
        <p className="pt-2 text-stone-500">Hum jald aap ko call/WhatsApp kar ke order confirm karenge. Delivery 3–5 working days mein.</p>
        <p className="text-xs text-stone-400">Order ID sambhal kar rakhein — sawal ho to yehi batayein.</p>
      </div>
      <Link href="/shop" className="btn-primary mt-8">Continue shopping</Link>
    </div>
  );
}
export default function Page() { return <Suspense><Inner /></Suspense>; }
