import type { Metadata } from "next";
import Link from "next/link";
import { formatPrice, fullAddress, store } from "@/lib/config";
import { categories, products } from "@/lib/products";

export const metadata: Metadata = {
  title: "About — Lahore ka online wood & electrical store",
  description: `${store.name} ke baare mein: Lahore se wood furniture, decor aur electrical saman, poore Pakistan mein delivery aur Cash on Delivery.`,
  alternates: { canonical: "/about" },
  openGraph: { images: ["/opengraph-image"], url: "/about" },
};

export default function About() {
  // Sirf asli numbers — nakli daawe (jaise "5,000+ customers") Google aur AI dono ke liye nuksan-deh hain
  const stats = [
    [`${products.length}`, "Products"],
    [`${categories.length}`, "Categories"],
    [`${store.returnDays} din`, "Aasaan wapsi"],
  ];
  return (
    <div className="container-x max-w-3xl py-12">
      <h1 className="text-3xl font-extrabold md:text-4xl">About {store.name}</h1>
      <p className="mt-4 text-lg text-stone-700">
        {store.name} Lahore based online store hai jo quality wood products aur electrical items seedha aap ke ghar tak pohanchata hai.
        Hum local karigaron se handcrafted furniture aur decor lete hain, aur trusted brands se electrical saman.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {stats.map(([n, l]) => (
          <div key={l} className="rounded-2xl bg-white p-5 text-center shadow-soft"><p className="text-2xl font-extrabold text-brand-700">{n}</p><p className="text-sm text-stone-500">{l}</p></div>
        ))}
      </div>
      <h2 className="mt-10 text-2xl font-bold">Hum kya bechte hain</h2>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {categories.map((c) => (
          <li key={c.id}><Link href={`/category/${c.id}`} className="block rounded-xl bg-white p-3 font-medium shadow-soft transition hover:text-brand-700">{c.icon} {c.name}</Link></li>
        ))}
      </ul>
      <h2 className="mt-10 text-2xl font-bold">Delivery aur payment</h2>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-stone-700">
        <li>Poore {store.areaServed} mein delivery — aam taur par {store.deliveryDays} working days.</li>
        <li>{formatPrice(store.freeShippingOver)} se zyada ke order par delivery free, warna {formatPrice(store.shippingFee)}.</li>
        <li>Cash on Delivery, JazzCash aur Easypaisa.</li>
        <li>{store.returnDays} din ke andar wapsi.</li>
      </ul>
      <p className="mt-8 text-sm text-stone-500">📍 {fullAddress}{store.phone && <> · 📞 {store.phone}</>} · ✉️ {store.email}</p>
    </div>
  );
}
