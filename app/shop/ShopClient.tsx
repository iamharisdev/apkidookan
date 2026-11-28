"use client";
import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { categories, products } from "@/lib/products";
import { useCart } from "@/lib/cart";
import ProductCard from "@/components/ProductCard";

// Slider ki hadd = sab se mehngi cheez (admin naye products daale to bhi sab dikhein)
const CEIL = Math.max(1000, Math.ceil(Math.max(0, ...products.map((p) => p.price)) / 500) * 500);

const sorts = { featured: "Featured", "price-asc": "Price: Low to High", "price-desc": "Price: High to Low", rating: "Top Rated" } as const;

export default function ShopClient({ fixedCat, intro }: { fixedCat?: string; intro?: string } = {}) {
  const sp = useSearchParams();
  const router = useRouter();
  const { wishlist } = useCart();
  const [q, setQ] = useState(sp.get("q") || "");
  const [cat, setCat] = useState(fixedCat || sp.get("cat") || "");
  const [sort, setSort] = useState<keyof typeof sorts>("featured");
  const [max, setMax] = useState(CEIL);
  const [inStock, setInStock] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const wishOnly = sp.get("wish") === "1";

  useEffect(() => { setQ(sp.get("q") || ""); setCat(fixedCat || sp.get("cat") || ""); }, [sp, fixedCat]);

  const list = useMemo(() => {
    let l = products.filter((p) =>
      (!cat || p.category === cat) &&
      (!q || p.name.toLowerCase().includes(q.toLowerCase())) &&
      p.price <= max && (!inStock || p.stock > 0) &&
      (!wishOnly || wishlist.includes(p.id)));
    if (sort === "price-asc") l = [...l].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") l = [...l].sort((a, b) => b.price - a.price);
    if (sort === "rating") l = [...l].sort((a, b) => b.rating - a.rating);
    if (sort === "featured") l = [...l].sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
    return l;
  }, [q, cat, sort, max, inStock, wishOnly, wishlist]);

  const reset = () => { setQ(""); setCat(fixedCat || ""); setMax(CEIL); setInStock(false); router.push(fixedCat ? `/category/${fixedCat}` : "/shop"); };

  return (
    <div className="container-x py-8">
      <h1 className="animate-fade-up text-3xl font-extrabold md:text-4xl">{wishOnly ? "My Wishlist ❤️" : cat ? categories.find((c) => c.id === cat)?.name : "All Products"}</h1>
      {intro && <p className="mt-2 max-w-3xl text-stone-600">{intro}</p>}
      <p className="mb-5 mt-1 text-sm text-stone-500"><span key={list.length} className="inline-block animate-pop font-semibold text-brand-700">{list.length}</span> products</p>

      <div className="no-scrollbar -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1">
        <Link href="/shop" className={`chip ${!cat ? "chip-active" : ""}`}>✨ Sab</Link>
        {categories.map((c) => (
          <Link key={c.id} href={`/category/${c.id}`} className={`chip ${cat === c.id ? "chip-active" : ""}`}>{c.icon} {c.name}</Link>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-[230px_1fr]">
        <button onClick={() => setShowFilters(!showFilters)} className="btn-outline py-2 md:hidden">⚙️ Filters {showFilters ? "chhupayein" : "dikhayein"}</button>
        <aside className={`space-y-5 rounded-2xl border border-stone-200 bg-white p-4 text-sm shadow-soft md:sticky md:top-28 md:block md:self-start ${showFilters ? "block animate-fade-up" : "hidden"}`}>
          <div>
            <p className="mb-2 font-semibold">Search</p>
            <input value={q} onChange={(e) => setQ(e.target.value)} className="input" placeholder="e.g. table" />
          </div>
          <div>
            <p className="mb-2 font-semibold">Max price: Rs {max.toLocaleString()}</p>
            <input type="range" min={500} max={CEIL} step={500} value={max} onChange={(e) => setMax(+e.target.value)} className="w-full accent-brand-600" />
          </div>
          <label className="flex items-center gap-2"><input type="checkbox" className="h-4 w-4 accent-brand-600" checked={inStock} onChange={(e) => setInStock(e.target.checked)} /> In stock only</label>
          <button onClick={reset} className="btn-outline w-full py-2">Reset filters</button>
        </aside>
        <div>
          <div className="mb-4 flex justify-end">
            <select value={sort} onChange={(e) => setSort(e.target.value as keyof typeof sorts)} className="input w-auto">
              {Object.entries(sorts).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          {list.length ? (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
              {list.map((p, i) => (
                <div key={`${p.id}-${cat}-${sort}`} className="animate-fade-up" style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}><ProductCard p={p} /></div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 rounded-2xl bg-white p-12 text-center text-stone-500 shadow-soft">
              <span className="animate-float text-5xl">{wishOnly ? "💔" : "🔍"}</span>
              <p>{wishOnly ? "Wishlist abhi khali hai." : "Koi product nahi mila."}</p>
              <button onClick={reset} className="btn-primary">{wishOnly ? "Products dekhein" : "Filters reset karein"}</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
