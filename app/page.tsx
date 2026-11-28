import Link from "next/link";
import { categories, products } from "@/lib/products";
import { store } from "@/lib/config";
import ProductCard from "@/components/ProductCard";

export default function Home() {
  const featured = products.filter((p) => p.featured);
  const deals = products.filter((p) => p.oldPrice).slice(0, 4);
  return (
    <>
      <section className="bg-gradient-to-br from-brand-100 to-brand-50">
        <div className="container-x grid items-center gap-8 py-14 md:grid-cols-2 md:py-20">
          <div>
            <p className="mb-3 inline-block rounded-full bg-brand-600/10 px-3 py-1 text-xs font-semibold text-brand-700">New Season Sale · Up to 25% off</p>
            <h1 className="text-4xl font-extrabold leading-tight md:text-5xl">Ghar ke liye behtareen <span className="text-brand-600">wood & electrical</span> products</h1>
            <p className="mt-4 text-stone-600">{store.tagline}.</p>
            <div className="mt-6 flex gap-3">
              <Link href="/shop" className="btn-primary">Shop now</Link>
              <Link href="/shop?cat=lighting" className="btn-outline">Explore lighting</Link>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 text-5xl">
            {["🪑", "💡", "🪵", "🔌", "🌀", "🪞"].map((e, i) => (
              <div key={i} className="flex aspect-square items-center justify-center rounded-2xl bg-white shadow-sm">{e}</div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-12">
        <h2 className="mb-5 text-2xl font-bold">Shop by category</h2>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          {categories.map((c) => (
            <Link key={c.id} href={`/shop?cat=${c.id}`} className="flex flex-col items-center gap-2 rounded-xl border border-stone-200 bg-white p-4 text-center text-sm font-medium hover:border-brand-500">
              <span className="text-3xl">{c.icon}</span>{c.name}
            </Link>
          ))}
        </div>
      </section>

      <section className="container-x pb-12">
        <div className="mb-5 flex items-end justify-between">
          <h2 className="text-2xl font-bold">Featured products</h2>
          <Link href="/shop" className="text-sm font-semibold text-brand-700">View all →</Link>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {featured.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
      </section>

      <section className="container-x pb-12">
        <div className="rounded-2xl bg-brand-900 p-8 text-white md:p-12">
          <h2 className="text-3xl font-bold">Today&apos;s deals 🔥</h2>
          <p className="mt-2 text-brand-100">Limited stock — jaldi karein.</p>
        </div>
        <div className="-mt-6 grid grid-cols-2 gap-4 px-4 md:grid-cols-4">
          {deals.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
      </section>

      <section className="container-x grid gap-4 pb-4 sm:grid-cols-4">
        {[["🚚", "Fast delivery", "All over Pakistan"], ["💵", "Cash on delivery", "Pay when you receive"], ["↩️", "7-day returns", "Hassle-free"], ["🛡️", "Warranty", "On selected items"]].map(([i, t, d]) => (
          <div key={t} className="flex items-center gap-3 rounded-xl bg-white p-4 shadow-sm">
            <span className="text-2xl">{i}</span>
            <div><p className="text-sm font-semibold">{t}</p><p className="text-xs text-stone-500">{d}</p></div>
          </div>
        ))}
      </section>
    </>
  );
}
