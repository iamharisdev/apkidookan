"use client";
import { useMemo, useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { categories, products } from "@/lib/products";
import { useCart } from "@/lib/cart";
import ProductCard from "@/components/ProductCard";

const sorts = { featured: "Featured", "price-asc": "Price: Low to High", "price-desc": "Price: High to Low", rating: "Top Rated" } as const;

export default function ShopClient() {
  const sp = useSearchParams();
  const router = useRouter();
  const { wishlist } = useCart();
  const [q, setQ] = useState(sp.get("q") || "");
  const [cat, setCat] = useState(sp.get("cat") || "");
  const [sort, setSort] = useState<keyof typeof sorts>("featured");
  const [max, setMax] = useState(25000);
  const [inStock, setInStock] = useState(false);
  const wishOnly = sp.get("wish") === "1";

  useEffect(() => { setQ(sp.get("q") || ""); setCat(sp.get("cat") || ""); }, [sp]);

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

  const reset = () => { setQ(""); setCat(""); setMax(25000); setInStock(false); router.push("/shop"); };

  return (
    <div className="container-x py-8">
      <h1 className="text-3xl font-bold">{wishOnly ? "My Wishlist" : cat ? categories.find((c) => c.id === cat)?.name : "All Products"}</h1>
      <p className="mb-6 text-sm text-stone-500">{list.length} products</p>
      <div className="grid gap-6 md:grid-cols-[220px_1fr]">
        <aside className="space-y-5 rounded-xl border border-stone-200 bg-white p-4 text-sm md:sticky md:top-24 md:self-start">
          <div>
            <p className="mb-2 font-semibold">Search</p>
            <input value={q} onChange={(e) => setQ(e.target.value)} className="input" placeholder="e.g. table" />
          </div>
          <div>
            <p className="mb-2 font-semibold">Category</p>
            <label className="flex items-center gap-2 py-0.5"><input type="radio" checked={!cat} onChange={() => setCat("")} /> All</label>
            {categories.map((c) => (
              <label key={c.id} className="flex items-center gap-2 py-0.5">
                <input type="radio" checked={cat === c.id} onChange={() => setCat(c.id)} /> {c.name}
              </label>
            ))}
          </div>
          <div>
            <p className="mb-2 font-semibold">Max price: Rs {max.toLocaleString()}</p>
            <input type="range" min={500} max={25000} step={500} value={max} onChange={(e) => setMax(+e.target.value)} className="w-full accent-brand-600" />
          </div>
          <label className="flex items-center gap-2"><input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} /> In stock only</label>
          <button onClick={reset} className="btn-outline w-full py-2">Reset filters</button>
        </aside>
        <div>
          <div className="mb-4 flex justify-end">
            <select value={sort} onChange={(e) => setSort(e.target.value as keyof typeof sorts)} className="input w-auto">
              {Object.entries(sorts).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          {list.length ? (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>
          ) : (
            <div className="rounded-xl bg-white p-10 text-center text-stone-500">Koi product nahi mila. <button onClick={reset} className="font-semibold text-brand-700">Reset</button></div>
          )}
        </div>
      </div>
    </div>
  );
}
