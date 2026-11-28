import Link from "next/link";
import { categories, products } from "@/lib/products";
import { store } from "@/lib/config";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import HeroArt from "@/components/HeroArt";
import Countdown from "@/components/Countdown";
import HeroBanner from "@/components/HeroBanner";
import Testimonials from "@/components/Testimonials";
import type { Metadata } from "next";
import { categoryDescription, faqs } from "@/lib/seo";

export const metadata: Metadata = { alternates: { canonical: "/" }, openGraph: { url: "/" } };

export default function Home() {
  const featured = products.filter((p) => p.featured);
  const bannerItems = products.filter((p) => p.banner);
  const deals = products.filter((p) => p.oldPrice).slice(0, 4);
  const maxOff = Math.max(0, ...products.map((p) => (p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0)));
  const heroItems = [...featured, ...products.filter((p) => !p.featured)].slice(0, 6);
  const countOf = (id: string) => products.filter((p) => p.category === id).length;
  const avgRating = products.length ? products.reduce((s, p) => s + p.rating, 0) / products.length : 0;

  return (
    <>
      {/* TOP BANNER — admin ke chune hue products (🎯). Koi na chuna ho to purana hero. */}
      {bannerItems.length > 0 && (
        <h1 className="sr-only">{store.name} — Wood furniture, decor, lighting aur electrical products online, Lahore se poore Pakistan mein delivery</h1>
      )}
      {bannerItems.length > 0 ? <HeroBanner items={bannerItems} /> : (
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-100 via-brand-50 to-white">
        <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 animate-blob rounded-full bg-brand-300/40 blur-3xl" />
        <div className="pointer-events-none absolute -right-10 top-20 h-80 w-80 animate-blob rounded-full bg-amber-200/50 blur-3xl [animation-delay:-4s]" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 animate-blob rounded-full bg-rose-200/40 blur-3xl [animation-delay:-8s]" />

        <div className="container-x relative grid items-center gap-12 py-16 md:grid-cols-2 md:py-24">
          <div className="animate-fade-up">
            {maxOff > 0 && (
              <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/70 px-3 py-1 text-xs font-semibold text-brand-700 shadow-sm backdrop-blur">
                <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" /></span>
                Sale live hai · {maxOff}% tak off
              </p>
            )}
            <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight md:text-6xl">
              Ghar ke liye behtareen{" "}
              <span className="relative whitespace-nowrap bg-gradient-to-r from-brand-500 via-brand-600 to-amber-600 bg-clip-text text-transparent">
                wood & electrical
                <svg className="absolute -bottom-2 left-0 w-full text-brand-300" viewBox="0 0 300 12" preserveAspectRatio="none" aria-hidden="true"><path d="M2 9c60-6 180-8 296-2" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round" /></svg>
              </span>{" "}
              products
            </h1>
            <p className="mt-5 max-w-md text-lg text-stone-600">{store.tagline}.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="btn-primary px-7 py-3.5 text-base">Shop now →</Link>
              <Link href="#deals" className="btn-outline px-7 py-3.5 text-base">Aaj ki deals 🔥</Link>
            </div>
            <dl className="mt-10 flex gap-8">
              {[[`${products.length}+`, "Products"], [`${categories.length}`, "Categories"], [`${avgRating.toFixed(1)}★`, "Avg rating"]].map(([v, l]) => (
                <div key={l}><dt className="text-2xl font-extrabold text-brand-800">{v}</dt><dd className="text-xs text-stone-500">{l}</dd></div>
              ))}
            </dl>
          </div>
          <div className="animate-fade-up [animation-delay:150ms]"><HeroArt items={heroItems} /></div>
        </div>
      </section>
      )}

      {/* CATEGORIES */}
      <section className="container-x py-16">
        <Reveal className="mb-8 text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-brand-600">Categories</p>
          <h2 className="mt-1 text-3xl font-extrabold">Aap ko kya chahiye?</h2>
        </Reveal>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((c, i) => (
            <Reveal key={c.id} delay={i * 60}>
              <Link href={`/category/${c.id}`}
                className="group flex h-full flex-col items-center gap-3 rounded-2xl border border-stone-200 bg-white p-5 text-center shadow-soft transition duration-300 hover:-translate-y-1.5 hover:border-brand-300 hover:shadow-lift">
                <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-4xl transition duration-300 group-hover:rotate-6 group-hover:scale-110 group-hover:bg-brand-100">{c.icon}</span>
                <span className="text-sm font-semibold">{c.name}</span>
                <span className="text-xs text-stone-400 transition group-hover:text-brand-600">{countOf(c.id)} items →</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* FEATURED */}
      {featured.length > 0 && (
        <section className="container-x pb-16">
          <Reveal className="mb-6 flex items-end justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-brand-600">Bestsellers</p>
              <h2 className="mt-1 text-3xl font-extrabold">Featured products</h2>
            </div>
            <Link href="/shop" className="group text-sm font-semibold text-brand-700">Sab dekhein <span className="inline-block transition group-hover:translate-x-1">→</span></Link>
          </Reveal>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {featured.map((p, i) => <Reveal key={p.id} delay={(i % 4) * 80}><ProductCard p={p} /></Reveal>)}
          </div>
        </section>
      )}

      {/* DEALS */}
      {deals.length > 0 && (
        <section id="deals" className="container-x scroll-mt-28 pb-16">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-800 via-brand-900 to-ink p-8 text-white md:p-12">
              <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 animate-blob rounded-full bg-brand-500/30 blur-3xl" />
              <div className="relative flex flex-wrap items-end justify-between gap-6 pb-6">
                <div>
                  <h2 className="text-3xl font-extrabold md:text-4xl">Aaj ki deals 🔥</h2>
                  <p className="mt-2 text-brand-100">Limited stock — deal raat 12 baje khatam.</p>
                </div>
                <Countdown />
              </div>
            </div>
          </Reveal>
          <div className="-mt-10 grid grid-cols-2 gap-4 px-3 md:grid-cols-4 md:px-6">
            {deals.map((p, i) => <Reveal key={p.id} delay={i * 80}><ProductCard p={p} /></Reveal>)}
          </div>
        </section>
      )}

      {/* REVIEWS — sirf approved, asli reviews */}
      <Testimonials />

      {/* ABOUT + FAQ — Google aur AI search ke liye saaf maloomat */}
      <section className="container-x grid gap-8 pb-16 lg:grid-cols-2">
        <Reveal>
          <h2 className="text-2xl font-extrabold">{store.name} ke baare mein</h2>
          <p className="mt-3 text-stone-700">{store.description}</p>
          <ul className="mt-4 space-y-2 text-sm text-stone-700">
            {categories.map((c) => (
              <li key={c.id}><Link href={`/category/${c.id}`} className="font-semibold text-brand-700 hover:underline">{c.icon} {c.name}</Link> — {categoryDescription(c)}</li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={100}>
          <h2 className="text-2xl font-extrabold">Aam sawal</h2>
          <div className="mt-3 space-y-2">
            {faqs.slice(1, 5).map((f) => (
              <details key={f.q} className="group rounded-xl border border-stone-200 bg-white p-4 shadow-soft">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold">
                  {f.q}<span className="text-brand-600 transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2 text-sm text-stone-600">{f.a}</p>
              </details>
            ))}
          </div>
          <Link href="/faq" className="mt-3 inline-block text-sm font-semibold text-brand-700 hover:underline">Sab sawal dekhein →</Link>
        </Reveal>
      </section>

      {/* TRUST */}
      <section className="container-x grid grid-cols-2 gap-4 pb-4 lg:grid-cols-4">
        {[["🚚", "Fast delivery", "Poore Pakistan mein"], ["💵", "Cash on delivery", "Saman milne par payment"], ["↩️", "7-din wapsi", "Koi jhanjhat nahi"], ["🛡️", "Warranty", "Selected items par"]].map(([icon, t, d], i) => (
          <Reveal key={t} delay={i * 60}>
            <div className="group flex h-full items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-soft transition hover:border-brand-200">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-2xl transition group-hover:scale-110">{icon}</span>
              <div><p className="text-sm font-bold">{t}</p><p className="text-xs text-stone-500">{d}</p></div>
            </div>
          </Reveal>
        ))}
      </section>
    </>
  );
}
