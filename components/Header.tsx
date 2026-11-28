"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { formatPrice, store } from "@/lib/config";
import { useCart } from "@/lib/cart";
import { products } from "@/lib/products";

const links = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

function SearchBox({ onDone, autoFocus }: { onDone?: () => void; autoFocus?: boolean }) {
  const [q, setQ] = useState("");
  const [focus, setFocus] = useState(false);
  const [active, setActive] = useState(-1);
  const router = useRouter();
  const box = useRef<HTMLFormElement>(null);

  const term = q.trim().toLowerCase();
  const hits = term ? products.filter((p) => p.name.toLowerCase().includes(term)).slice(0, 6) : [];

  const go = (href: string) => { router.push(href); setQ(""); setFocus(false); onDone?.(); };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (active >= 0 && hits[active]) return go(`/product/${hits[active].slug}`);
    go(`/shop${q ? `?q=${encodeURIComponent(q)}` : ""}`);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(hits.length - 1, a + 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(-1, a - 1)); }
    if (e.key === "Escape") setFocus(false);
  };

  useEffect(() => {
    const out = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setFocus(false);
    document.addEventListener("mousedown", out);
    return () => document.removeEventListener("mousedown", out);
  }, []);

  return (
    <form ref={box} onSubmit={submit} className="relative w-full">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400">🔍</span>
      <input value={q} autoFocus={autoFocus}
        onChange={(e) => { setQ(e.target.value); setActive(-1); setFocus(true); }}
        onFocus={() => setFocus(true)} onKeyDown={onKey}
        placeholder="Kya dhoond rahe hain?" className="input rounded-full pl-9" aria-label="Search" />
      {focus && term && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 animate-fade-up overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-lift">
          {hits.length ? hits.map((p, i) => (
            <button type="button" key={p.id} onMouseEnter={() => setActive(i)} onClick={() => go(`/product/${p.slug}`)}
              className={`flex w-full items-center gap-3 px-3 py-2 text-left transition ${i === active ? "bg-brand-50" : ""}`}>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-xl" style={{ background: `hsl(${p.hue} 55% 85%)` }}>{p.icon}</span>
              <span className="min-w-0 flex-1 truncate text-sm">{p.name}</span>
              <span className="text-sm font-semibold text-brand-700">{formatPrice(p.price)}</span>
            </button>
          )) : <p className="px-4 py-3 text-sm text-stone-500">&ldquo;{q}&rdquo; ke liye kuch nahi mila</p>}
          {hits.length > 0 && <button onMouseEnter={() => setActive(-1)} className="block w-full border-t bg-stone-50 px-4 py-2 text-left text-sm font-semibold text-brand-700 hover:bg-brand-50">Sab results dekhein →</button>}
        </div>
      )}
    </form>
  );
}

export default function Header() {
  const { count, wishlist, setDrawerOpen } = useCart();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 10);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className={`sticky top-0 z-40 border-b transition-all duration-300 ${scrolled ? "border-stone-200 bg-white/85 shadow-soft backdrop-blur-lg" : "border-transparent bg-white"}`}>
      <div className="overflow-hidden bg-brand-900 py-1.5 text-xs text-brand-100">
        <div className="flex w-max animate-marquee gap-12 whitespace-nowrap hover:[animation-play-state:paused]">
          {[0, 1].map((k) => (
            <div key={k} className="flex gap-12" aria-hidden={k === 1}>
              <span>🚚 Rs {store.freeShippingOver.toLocaleString()} se zyada ke order par free delivery</span>
              <span>💵 Cash on Delivery available</span>
              <span>↩️ 7 din mein aasaan wapsi</span>
              <span>{store.phone ? `📞 ${store.phone}` : `✉️ ${store.email}`}</span>
              <span>🛡️ Selected items par warranty</span>
            </div>
          ))}
        </div>
      </div>
      <div className="container-x flex h-16 items-center gap-4">
        <button className="relative h-10 w-10 md:hidden" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
          <span className={`absolute left-2 right-2 h-0.5 rounded bg-ink transition ${open ? "top-1/2 rotate-45" : "top-3"}`} />
          <span className={`absolute left-2 right-2 top-1/2 h-0.5 rounded bg-ink transition ${open ? "opacity-0" : ""}`} />
          <span className={`absolute left-2 right-2 h-0.5 rounded bg-ink transition ${open ? "top-1/2 -rotate-45" : "bottom-3"}`} />
        </button>
        <Link href="/" className="group flex items-center gap-1.5 text-xl font-extrabold tracking-tight">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-400 to-brand-700 text-base text-white shadow-md transition group-hover:rotate-12">🏠</span>
          <span className="bg-gradient-to-r from-brand-600 to-brand-800 bg-clip-text text-transparent">{store.name}</span>
        </Link>
        <nav className="hidden gap-1 text-sm font-medium md:flex">
          {links.map((l) => {
            const on = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <Link key={l.href} href={l.href} className={`relative rounded-lg px-3 py-2 transition hover:text-brand-700 ${on ? "text-brand-700" : ""}`}>
                {l.label}
                <span className={`absolute inset-x-3 -bottom-0.5 h-0.5 origin-left rounded bg-brand-600 transition-transform duration-300 ${on ? "scale-x-100" : "scale-x-0"}`} />
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto hidden w-72 sm:block"><SearchBox /></div>
        <Link href="/shop?wish=1" className="relative ml-auto flex h-10 w-10 items-center justify-center rounded-full text-xl transition hover:bg-brand-100 sm:ml-0" aria-label="Wishlist">
          🤍{wishlist.length > 0 && <Badge n={wishlist.length} />}
        </Link>
        <button onClick={() => setDrawerOpen(true)} className="relative flex h-10 w-10 items-center justify-center rounded-full text-xl transition hover:bg-brand-100" aria-label="Cart">
          🛒{count > 0 && <Badge n={count} />}
        </button>
      </div>
      <div className={`grid transition-all duration-300 md:hidden ${open ? "grid-rows-[1fr] border-t" : "grid-rows-[0fr]"}`}>
        <div className="overflow-hidden">
          <div className="container-x space-y-1 py-3">
            <SearchBox onDone={() => setOpen(false)} />
            {links.map((l) => <Link key={l.href} href={l.href} className="block rounded-lg px-2 py-2 font-medium hover:bg-brand-50">{l.label}</Link>)}
          </div>
        </div>
      </div>
    </header>
  );
}

// key={n} — har tabdeeli par "pop" animation dobara chale
const Badge = ({ n }: { n: number }) => (
  <span key={n} className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 animate-pop items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white ring-2 ring-white">{n}</span>
);
