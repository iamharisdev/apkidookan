import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategory, getProduct, products } from "@/lib/products";
import { formatPrice } from "@/lib/config";
import ProductImage from "@/components/ProductImage";
import ProductCard from "@/components/ProductCard";
import Stars from "@/components/Stars";
import AddToCart from "./AddToCart";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const p = getProduct(params.slug);
  return { title: p?.name ?? "Product", description: p?.description };
}

export default function ProductPage({ params }: { params: { slug: string } }) {
  const p = getProduct(params.slug);
  if (!p) notFound();
  const cat = getCategory(p.category);
  const related = products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);
  return (
    <div className="container-x py-8">
      <nav className="mb-6 text-sm text-stone-500">
        <Link href="/">Home</Link> / <Link href={`/shop?cat=${p.category}`}>{cat?.name}</Link> / <span className="text-ink">{p.name}</span>
      </nav>
      <div className="grid gap-8 md:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-stone-200"><ProductImage p={p} /></div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">{cat?.name}</p>
          <h1 className="mt-1 text-3xl font-bold">{p.name}</h1>
          <div className="mt-2"><Stars rating={p.rating} reviews={p.reviews} /></div>
          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-brand-700">{formatPrice(p.price)}</span>
            {p.oldPrice && <span className="text-lg text-stone-400 line-through">{formatPrice(p.oldPrice)}</span>}
          </div>
          <p className={`mt-2 text-sm font-medium ${p.stock ? "text-green-700" : "text-red-600"}`}>
            {p.stock ? `In stock (${p.stock} available)` : "Out of stock"}
          </p>
          <p className="mt-4 text-stone-700">{p.description}</p>
          <AddToCart id={p.id} stock={p.stock} />
          <table className="mt-8 w-full overflow-hidden rounded-lg bg-white text-sm">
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
      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-5 text-2xl font-bold">You may also like</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div>
        </section>
      )}
    </div>
  );
}
