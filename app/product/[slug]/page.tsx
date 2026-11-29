import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategory, getProduct, products } from "@/lib/products";
import { formatPrice, store } from "@/lib/config";
import ZoomImage from "@/components/ZoomImage";
import Reveal from "@/components/Reveal";
import ProductCard from "@/components/ProductCard";
import Stars from "@/components/Stars";
import AddToCart from "./AddToCart";
import ProductReviews from "@/components/ProductReviews";
import { ratingOf, reviewsFor } from "@/lib/reviews";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd, productJsonLd } from "@/lib/seo";
import type { Metadata } from "next";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProduct((await params).slug);
  if (!p) return { title: "Product not found" };
  const cat = getCategory(p.category);
  const off = p.oldPrice ? ` (${Math.round((1 - p.price / p.oldPrice) * 100)}% off)` : "";
  const title = `${p.name} — ${formatPrice(p.price)}${off}`;
  const description = `${p.description} ${cat ? cat.name + " · " : ""}Delivered across Pakistan from Lahore, Cash on Delivery, ${store.returnDays}-day returns.`.slice(0, 300);
  return {
    title,
    description,
    alternates: { canonical: `/product/${p.slug}` },
    openGraph: { type: "website", url: `/product/${p.slug}`, title: `${p.name} | ${store.name}`, description },
    twitter: { card: "summary_large_image", title: `${p.name} | ${store.name}`, description },
    other: {
      "product:price:amount": String(p.price),
      "product:price:currency": store.currencyCode,
      "product:availability": p.stock > 0 ? "in stock" : "out of stock",
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const p = getProduct((await params).slug);
  if (!p) notFound();
  const cat = getCategory(p.category);
  const related = products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);
  return (
    <div className="container-x py-8">
      <JsonLd data={[
        productJsonLd(p, cat?.name),
        breadcrumbJsonLd([{ name: "Home", path: "/" }, ...(cat ? [{ name: cat.name, path: `/category/${cat.id}` }] : []), { name: p.name, path: `/product/${p.slug}` }]),
      ]} />
      <nav className="mb-6 text-sm text-stone-500" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-brand-700">Home</Link> / <Link href={`/category/${p.category}`} className="hover:text-brand-700">{cat?.name}</Link> / <span className="text-ink">{p.name}</span>
      </nav>
      <div className="grid gap-10 md:grid-cols-2">
        <div className="animate-fade-up md:sticky md:top-28 md:self-start"><ZoomImage p={p} /></div>
        <div className="animate-fade-up [animation-delay:100ms]">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">{cat?.name}</p>
          <h1 className="mt-1 text-3xl font-extrabold md:text-4xl">{p.name}</h1>
          <a href="#reviews" className="mt-2 inline-block"><Stars rating={ratingOf(p).rating} reviews={ratingOf(p).count} /></a>
          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-brand-700">{formatPrice(p.price)}</span>
            {p.oldPrice && <span className="text-lg text-stone-400 line-through">{formatPrice(p.oldPrice)}</span>}
            {p.oldPrice && <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-sm font-semibold text-green-700">Save {formatPrice(p.oldPrice - p.price)}</span>}
          </div>
          <p className={`mt-2 text-sm font-medium ${p.stock ? "text-green-700" : "text-red-600"}`}>
            {p.stock ? (p.stock <= 5 ? `⚡ Hurry — only ${p.stock} left` : `✓ In stock (${p.stock} available)`) : "Out of stock"}
          </p>
          <p className="mt-4 text-stone-700">{p.description}</p>
          <AddToCart id={p.id} stock={p.stock} />
          <div className="mt-6 grid grid-cols-3 gap-2 text-center text-xs">
            {[["🚚", p.price >= store.freeShippingOver ? "Free delivery" : `Delivery ${formatPrice(store.shippingFee)}`], ["💵", "Cash on delivery"], ["↩️", "7-day returns"]].map(([i, t]) => (
              <div key={t} className="rounded-xl border border-stone-200 bg-white p-3"><span className="block text-xl">{i}</span>{t}</div>
            ))}
          </div>
          <table className="mt-6 w-full overflow-hidden rounded-xl bg-white text-sm shadow-soft">
            <tbody>
              {Object.entries(p.specs).map(([k, v]) => (
                <tr key={k} className="border-b border-stone-100 last:border-0">
                  <td className="w-1/3 bg-stone-50 px-3 py-2 font-medium">{k}</td><td className="px-3 py-2">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <ProductReviews list={reviewsFor(p.id)} />
      {related.length > 0 && (
        <section className="mt-14">
          <Reveal><h2 className="mb-5 text-2xl font-extrabold">You may also like</h2></Reveal>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{related.map((r, i) => <Reveal key={r.id} delay={i * 80}><ProductCard p={r} /></Reveal>)}</div>
        </section>
      )}
    </div>
  );
}
