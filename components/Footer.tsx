import Link from "next/link";
import { store } from "@/lib/config";
import { categories } from "@/lib/products";

export default function Footer() {
  return (
    <footer className="mt-16 bg-brand-900 text-brand-100">
      <div className="container-x grid gap-8 py-10 text-sm sm:grid-cols-3">
        <div>
          <p className="text-lg font-bold text-white">{store.name}</p>
          <p className="mt-2 opacity-80">{store.tagline}</p>
        </div>
        <div>
          <p className="mb-2 font-semibold text-white">Categories</p>
          {categories.map((c) => <Link key={c.id} href={`/shop?cat=${c.id}`} className="block opacity-80 hover:opacity-100">{c.name}</Link>)}
        </div>
        <div>
          <p className="mb-2 font-semibold text-white">Contact</p>
          <p className="opacity-80">{store.address}</p>
          <p className="opacity-80">{store.phone}</p>
          <p className="opacity-80">{store.email}</p>
        </div>
      </div>
      <p className="border-t border-white/10 py-4 text-center text-xs opacity-60">© {new Date().getFullYear()} {store.name}. All rights reserved.</p>
    </footer>
  );
}
