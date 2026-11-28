"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { store } from "@/lib/config";
import { useCart } from "@/lib/cart";

export default function Header() {
  const { count, wishlist } = useCart();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const search = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/shop${q ? `?q=${encodeURIComponent(q)}` : ""}`);
    setOpen(false);
  };
  const links = [
    { href: "/", label: "Home" },
    { href: "/shop", label: "Shop" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
  ];
  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur">
      <div className="bg-brand-900 py-1.5 text-center text-xs text-brand-100">
        Free delivery on orders above Rs {store.freeShippingOver.toLocaleString()} · Cash on Delivery available
      </div>
      <div className="container-x flex h-16 items-center gap-4">
        <button className="text-2xl md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
        <Link href="/" className="text-xl font-extrabold tracking-tight text-brand-700">{store.name}</Link>
        <nav className="hidden gap-5 text-sm font-medium md:flex">
          {links.map((l) => <Link key={l.href} href={l.href} className="hover:text-brand-600">{l.label}</Link>)}
        </nav>
        <form onSubmit={search} className="ml-auto hidden w-64 sm:block">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products..." className="input" />
        </form>
        <Link href="/shop?wish=1" className="relative ml-auto text-xl sm:ml-0" aria-label="Wishlist">
          🤍{wishlist.length > 0 && <Badge n={wishlist.length} />}
        </Link>
        <Link href="/cart" className="relative text-xl" aria-label="Cart">
          🛒{count > 0 && <Badge n={count} />}
        </Link>
      </div>
      {open && (
        <div className="container-x space-y-3 border-t py-3 md:hidden">
          <form onSubmit={search}><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search..." className="input" /></form>
          {links.map((l) => <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="block font-medium">{l.label}</Link>)}
        </div>
      )}
    </header>
  );
}

const Badge = ({ n }: { n: number }) => (
  <span className="absolute -right-2 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white">{n}</span>
);
