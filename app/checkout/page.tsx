"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart";
import { products } from "@/lib/products";
import { formatPrice, store } from "@/lib/config";
import Summary from "@/components/Summary";

const cities = ["Lahore", "Karachi", "Islamabad", "Rawalpindi", "Faisalabad", "Multan", "Peshawar", "Quetta", "Sialkot", "Gujranwala"];

export default function Checkout() {
  const { items, subtotal, clear } = useCart();
  const router = useRouter();
  const [pay, setPay] = useState("cod");
  const [loading, setLoading] = useState(false);
  const shipping = subtotal >= store.freeShippingOver ? 0 : store.shippingFee;

  if (!items.length)
    return <div className="container-x py-20 text-center"><h1 className="text-2xl font-bold">Cart khaali hai</h1><Link href="/shop" className="btn-primary mt-6">Shop now</Link></div>;

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const data = Object.fromEntries(new FormData(e.currentTarget));
    // Dummy order — yahan apni API / Stripe / JazzCash integration lagayein
    await new Promise((r) => setTimeout(r, 1200));
    const orderId = "DK" + Date.now().toString().slice(-6);
    try {
      sessionStorage.setItem("last-order", JSON.stringify({ orderId, name: data.name, total: subtotal + shipping, pay }));
    } catch {}
    clear();
    router.push(`/order-success?id=${orderId}`);
  };

  return (
    <div className="container-x py-8">
      <h1 className="mb-6 text-3xl font-bold">Checkout</h1>
      <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <section className="rounded-xl border border-stone-200 bg-white p-5">
            <h2 className="mb-4 font-bold">Shipping details</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <input required name="name" placeholder="Full name" className="input" />
              <input required name="phone" type="tel" pattern="03[0-9]{9}" title="03XXXXXXXXX" placeholder="Phone (03XXXXXXXXX)" className="input" />
              <input name="email" type="email" placeholder="Email (optional)" className="input sm:col-span-2" />
              <input required name="address" placeholder="House / Street / Area" className="input sm:col-span-2" />
              <select required name="city" className="input" defaultValue="">
                <option value="" disabled>Select city</option>
                {cities.map((c) => <option key={c}>{c}</option>)}
              </select>
              <input name="postal" placeholder="Postal code" className="input" />
              <textarea name="notes" placeholder="Order notes (optional)" className="input sm:col-span-2" rows={2} />
            </div>
          </section>
          <section className="rounded-xl border border-stone-200 bg-white p-5">
            <h2 className="mb-4 font-bold">Payment method</h2>
            {[["cod", "💵 Cash on Delivery"], ["card", "💳 Credit / Debit Card"], ["wallet", "📱 JazzCash / Easypaisa"]].map(([v, l]) => (
              <label key={v} className={`mb-2 flex cursor-pointer items-center gap-3 rounded-lg border p-3 ${pay === v ? "border-brand-600 bg-brand-50" : "border-stone-200"}`}>
                <input type="radio" name="pay" value={v} checked={pay === v} onChange={() => setPay(v)} className="accent-brand-600" /> {l}
              </label>
            ))}
            {pay === "card" && (
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <input placeholder="4242 4242 4242 4242" className="input sm:col-span-3" />
                <input placeholder="MM/YY" className="input" /><input placeholder="CVC" className="input" />
                <p className="text-xs text-stone-500 sm:col-span-3">Demo mode — koi real payment nahi hogi.</p>
              </div>
            )}
          </section>
        </div>
        <Summary subtotal={subtotal} shipping={shipping}>
          <ul className="mt-4 space-y-1 border-t pt-3 text-xs text-stone-600">
            {items.map((i) => { const p = products.find((x) => x.id === i.id); return p && <li key={i.id} className="flex justify-between gap-2"><span className="truncate">{p.name} × {i.qty}</span><span>{formatPrice(p.price * i.qty)}</span></li>; })}
          </ul>
          <button disabled={loading} className="btn-primary mt-4 w-full">{loading ? "Placing order..." : "Place order"}</button>
        </Summary>
      </form>
    </div>
  );
}
