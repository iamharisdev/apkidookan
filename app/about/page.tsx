import type { Metadata } from "next";
import Link from "next/link";
import { formatPrice, fullAddress, store } from "@/lib/config";
import { categories, products } from "@/lib/products";

export const metadata: Metadata = {
  title: "About — Online wood & electrical store in Lahore",
  description: `About ${store.name}: wood furniture, decor and electrical products from Lahore, with delivery across Pakistan and Cash on Delivery.`,
  alternates: { canonical: "/about" },
  openGraph: { images: ["/opengraph-image"], url: "/about" },
};

export default function About() {
  // Sirf asli numbers — nakli daawe (jaise "5,000+ customers") Google aur AI dono ke liye nuksan-deh hain
  const stats = [
    [`${products.length}`, "Products"],
    [`${categories.length}`, "Categories"],
    [`${store.returnDays} days`, "Easy returns"],
  ];
  return (
    <div className="container-x max-w-3xl py-12">
      <h1 className="text-3xl font-extrabold md:text-4xl">About {store.name}</h1>
      <p className="mt-4 text-lg text-stone-700">
        {store.name} is a Lahore-based online store that delivers quality wood products and electrical items straight to your door.
        Our handcrafted furniture and decor come from local craftsmen, and our electrical products from trusted brands.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {stats.map(([n, l]) => (
          <div key={l} className="rounded-2xl bg-white p-5 text-center shadow-soft"><p className="text-2xl font-extrabold text-brand-700">{n}</p><p className="text-sm text-stone-500">{l}</p></div>
        ))}
      </div>
      <h2 className="mt-10 text-2xl font-bold">What we sell</h2>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {categories.map((c) => (
          <li key={c.id}><Link href={`/category/${c.id}`} className="block rounded-xl bg-white p-3 font-medium shadow-soft transition hover:text-brand-700">{c.icon} {c.name}</Link></li>
        ))}
      </ul>
      <h2 className="mt-10 text-2xl font-bold">Delivery and payment</h2>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-stone-700">
        <li>Delivery all over {store.areaServed} — usually {store.deliveryDays} working days.</li>
        <li>Free delivery on orders over {formatPrice(store.freeShippingOver)}, otherwise {formatPrice(store.shippingFee)}.</li>
        <li>Cash on Delivery, JazzCash and Easypaisa.</li>
        <li>Returns within {store.returnDays} days.</li>
      </ul>
      <p className="mt-8 text-sm text-stone-500">📍 {fullAddress}{store.phone && <> · 📞 {store.phone}</>} · ✉️ {store.email}</p>
    </div>
  );
}
