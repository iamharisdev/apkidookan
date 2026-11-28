"use client";
import { useEffect, useMemo, useState, useTransition } from "react";
import type { Catalog, CategoryInfo, Product } from "@/lib/products";
import { slugify } from "@/lib/products";
import { formatPrice } from "@/lib/config";
import { publishCatalog } from "./actions";

type Props = { initial: Catalog; initialVersion: string; mode: "github" | "local" };

const mrpOf = (p: Product) => p.oldPrice ?? p.price;
const discountOf = (p: Product) => (p.oldPrice && p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0);
const withDiscount = (p: Product, mrp: number, pct: number): Product => {
  pct = Math.min(95, Math.max(0, pct || 0));
  const price = Math.round(mrp * (1 - pct / 100));
  const { oldPrice: _o, ...rest } = p;
  return pct > 0 && price < mrp ? { ...rest, price, oldPrice: mrp } : { ...rest, price: mrp };
};

export default function AdminClient({ initial, initialVersion, mode }: Props) {
  const [catalog, setCatalog] = useState(initial);
  const [saved, setSaved] = useState(JSON.stringify(initial));
  const [version, setVersion] = useState(initialVersion);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [showCats, setShowCats] = useState(false);

  const dirty = JSON.stringify(catalog) !== saved;
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const { products, categories } = catalog;
  const list = useMemo(
    () => products.filter((p) => (!cat || p.category === cat) && p.name.toLowerCase().includes(q.toLowerCase())),
    [products, q, cat]
  );

  const setProducts = (fn: (l: Product[]) => Product[]) => setCatalog((c) => ({ ...c, products: fn(c.products) }));
  const update = (id: string, patch: Partial<Product> | ((p: Product) => Product)) =>
    setProducts((l) => l.map((p) => (p.id === id ? (typeof patch === "function" ? patch(p) : { ...p, ...patch }) : p)));

  const add = () => {
    const id = String(Math.max(0, ...products.map((p) => Number(p.id) || 0)) + 1);
    const p: Product = {
      id, slug: "", name: "Naya product", category: cat || categories[0]?.id || "", price: 1000,
      rating: 0, reviews: 0, stock: 10, description: "", specs: {}, hue: Math.floor(Math.random() * 360), icon: "📦",
    };
    setProducts((l) => [p, ...l]);
    setOpen(id);
    setQ("");
  };

  const remove = (p: Product) => {
    if (confirm(`"${p.name}" delete karein?`)) setProducts((l) => l.filter((x) => x.id !== p.id));
  };

  const bulkDiscount = (pct: number) => {
    const target = cat ? categories.find((c) => c.id === cat)?.name : "SAB products";
    if (!confirm(`${target} par ${pct}% discount lagayein? (pehle wala discount replace ho jayega)`)) return;
    setProducts((l) => l.map((p) => (!cat || p.category === cat ? withDiscount(p, mrpOf(p), pct) : p)));
  };

  const publish = () =>
    start(async () => {
      setMsg(null);
      const r = await publishCatalog(catalog, version);
      if (!r.ok) return setMsg({ ok: false, text: r.error });
      setVersion(r.version);
      setSaved(JSON.stringify(catalog));
      setMsg({
        ok: true,
        text: r.mode === "github"
          ? "✅ Save ho gaya! Website 1–2 minute mein khud update ho jayegi (Vercel redeploy)."
          : "✅ Local file mein save ho gaya (dev mode) — page refresh karke dekhein.",
      });
    });

  return (
    <div className="container-x py-8">
      <div className="sticky top-[92px] z-30 -mx-4 mb-6 flex flex-wrap items-center gap-3 border-b bg-brand-50/95 px-4 py-3 backdrop-blur">
        <h1 className="mr-auto text-2xl font-bold">Admin panel</h1>
        {dirty && <span className="text-sm font-medium text-amber-700">● Unsaved changes</span>}
        <button className="btn-outline" disabled={!dirty || pending} onClick={() => { setCatalog(JSON.parse(saved)); setMsg(null); }}>Undo all</button>
        <button className="btn-primary" disabled={!dirty || pending} onClick={publish}>{pending ? "Saving..." : "Save & Publish"}</button>
        {msg && <p className={`w-full text-sm ${msg.ok ? "text-green-700" : "text-red-600"}`}>{msg.text}</p>}
      </div>

      <div className="mb-4 flex flex-wrap gap-3">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search..." className="input max-w-xs" />
        <select value={cat} onChange={(e) => setCat(e.target.value)} className="input max-w-[200px]">
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
        </select>
        <button className="btn-primary" onClick={add}>+ Add product</button>
        <BulkDiscount onApply={bulkDiscount} label={cat ? "is category" : "sab"} />
        <button className="btn-outline" onClick={() => setShowCats(!showCats)}>Categories</button>
      </div>

      {showCats && <CategoryEditor categories={categories} products={products} onChange={(categories) => setCatalog((c) => ({ ...c, categories }))} />}

      <p className="mb-2 text-sm text-stone-500">🎯 Banner mein: {products.filter((p) => p.banner).length} · {list.length} products {mode === "local" && "· local dev mode (file mein save hota hai)"}</p>
      <div className="divide-y rounded-2xl bg-white shadow-sm">
        {list.map((p) => (
          <div key={p.id}>
            <div className="flex flex-wrap items-center gap-3 p-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg text-xl" style={{ background: `hsl(${p.hue} 60% 85%)` }}>{p.icon}</span>
              <button className="min-w-[180px] flex-1 text-left font-medium hover:text-brand-600" onClick={() => setOpen(open === p.id ? null : p.id)}>
                {p.name}
                <span className="block text-xs font-normal text-stone-500">{categories.find((c) => c.id === p.category)?.name ?? "—"} · stock {p.stock}{p.featured && " · ⭐ featured"}{p.banner && " · 🎯 banner"}</span>
              </button>
              <div className="text-right text-sm">
                <div className="font-semibold">{formatPrice(p.price)}</div>
                {p.oldPrice && <div className="text-xs text-stone-400"><s>{formatPrice(p.oldPrice)}</s> <span className="text-green-700">-{discountOf(p)}%</span></div>}
              </div>
              <button className="btn-outline px-3 py-1.5" onClick={() => setOpen(open === p.id ? null : p.id)}>{open === p.id ? "Close" : "Edit"}</button>
              <button className="px-2 text-red-600 hover:text-red-800" onClick={() => remove(p)} aria-label="Delete">🗑</button>
            </div>
            {open === p.id && <ProductEditor p={p} categories={categories} onChange={(fn) => update(p.id, fn)} />}
          </div>
        ))}
        {!list.length && <p className="p-6 text-center text-stone-500">Koi product nahi mila.</p>}
      </div>
    </div>
  );
}

function BulkDiscount({ onApply, label }: { onApply: (pct: number) => void; label: string }) {
  const [pct, setPct] = useState(10);
  return (
    <div className="flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-2">
      <input type="number" min={0} max={95} value={pct} onChange={(e) => setPct(Number(e.target.value))} className="w-14 py-2 text-sm outline-none" />
      <span className="text-sm">%</span>
      <button className="text-sm font-semibold text-brand-700 hover:underline" onClick={() => onApply(pct)}>Discount on {label}</button>
    </div>
  );
}

function Field({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return <label className={`block text-sm ${wide ? "sm:col-span-2 lg:col-span-4" : ""}`}><span className="mb-1 block font-medium text-stone-600">{label}</span>{children}</label>;
}

function ProductEditor({ p, categories, onChange }: { p: Product; categories: CategoryInfo[]; onChange: (fn: (p: Product) => Product) => void }) {
  const set = (patch: Partial<Product>) => onChange((x) => ({ ...x, ...patch }));
  const mrp = mrpOf(p);
  const pct = discountOf(p);
  const num = (v: string) => Math.max(0, Number(v) || 0);
  const [specsText, setSpecsText] = useState(Object.entries(p.specs).map(([k, v]) => `${k}: ${v}`).join("\n"));

  return (
    <div className="grid gap-4 bg-stone-50 p-4 sm:grid-cols-2 lg:grid-cols-4">
      <Field label="Naam" wide><input className="input" value={p.name} onChange={(e) => set({ name: e.target.value })} /></Field>
      <Field label="Category">
        <select className="input" value={p.category} onChange={(e) => set({ category: e.target.value })}>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </Field>
      <Field label="Stock"><input type="number" min={0} className="input" value={p.stock} onChange={(e) => set({ stock: num(e.target.value) })} /></Field>
      <Field label="Icon (emoji)"><input className="input" value={p.icon} onChange={(e) => set({ icon: e.target.value })} /></Field>
      <Field label={`Image color (${p.hue})`}><input type="range" min={0} max={360} className="w-full" value={p.hue} onChange={(e) => set({ hue: Number(e.target.value) })} /></Field>

      <Field label="Asli price (Rs)"><input type="number" min={0} className="input" value={mrp} onChange={(e) => onChange((x) => withDiscount(x, num(e.target.value), pct))} /></Field>
      <Field label="Discount %"><input type="number" min={0} max={95} className="input" value={pct} onChange={(e) => onChange((x) => withDiscount(x, mrp, num(e.target.value)))} /></Field>
      <Field label="Bechne ki price (Rs)">
        <input type="number" min={0} className="input font-semibold" value={p.price}
          onChange={(e) => { const v = num(e.target.value); onChange((x) => { const { oldPrice: _o, ...r } = x; return v < mrp ? { ...r, price: v, oldPrice: mrp } : { ...r, price: v }; }); }} />
      </Field>
      <label className="flex items-center gap-2 self-end pb-2 text-sm font-medium">
        <input type="checkbox" checked={!!p.featured} onChange={(e) => set({ featured: e.target.checked || undefined })} /> Home page par featured ⭐
      </label>

      <div className="rounded-xl border-2 border-dashed border-brand-200 bg-white p-3 sm:col-span-2 lg:col-span-4">
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={!!p.banner} onChange={(e) => set({ banner: e.target.checked || undefined })} /> 🎯 Website ke top banner mein dikhayein
        </label>
        {p.banner && (
          <input className="input mt-2" maxLength={200} value={p.bannerText ?? ""} onChange={(e) => set({ bannerText: e.target.value || undefined })}
            placeholder="Banner ki chhoti detail (khali chhorein to description dikhegi)" />
        )}
      </div>

      <Field label="Rating (0–5)"><input type="number" min={0} max={5} step={0.1} className="input" value={p.rating} onChange={(e) => set({ rating: Number(e.target.value) })} /></Field>
      <Field label="Reviews"><input type="number" min={0} className="input" value={p.reviews} onChange={(e) => set({ reviews: num(e.target.value) })} /></Field>

      <Field label="Description" wide><textarea rows={3} className="input" value={p.description} onChange={(e) => set({ description: e.target.value })} /></Field>
      <Field label="Specs (har line: Naam: Value)" wide>
        <textarea rows={4} className="input font-mono" value={specsText}
          onChange={(e) => {
            setSpecsText(e.target.value);
            const specs: Record<string, string> = {};
            for (const line of e.target.value.split("\n")) {
              const i = line.indexOf(":");
              if (i > 0) specs[line.slice(0, i).trim()] = line.slice(i + 1).trim();
            }
            set({ specs });
          }} />
      </Field>
      <p className="text-xs text-stone-500 sm:col-span-2 lg:col-span-4">URL: /product/{slugify(p.name) || "…"}</p>
    </div>
  );
}

function CategoryEditor({ categories, products, onChange }: { categories: CategoryInfo[]; products: Product[]; onChange: (c: CategoryInfo[]) => void }) {
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("📦");
  const addCat = () => {
    const id = slugify(name);
    if (!id || categories.some((c) => c.id === id)) return alert("Naam khali hai ya pehle se mojood hai.");
    onChange([...categories, { id, name: name.trim(), icon }]);
    setName("");
  };
  return (
    <div className="mb-6 rounded-2xl bg-white p-4 shadow-sm">
      <h2 className="mb-3 font-bold">Categories</h2>
      <div className="space-y-2">
        {categories.map((c, i) => {
          const count = products.filter((p) => p.category === c.id).length;
          return (
            <div key={c.id} className="flex items-center gap-2">
              <input className="input w-16" value={c.icon} onChange={(e) => onChange(categories.map((x, j) => (j === i ? { ...x, icon: e.target.value } : x)))} />
              <input className="input max-w-xs" value={c.name} onChange={(e) => onChange(categories.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
              <span className="text-xs text-stone-500">{count} products</span>
              <button className="px-2 text-red-600 disabled:opacity-30" disabled={count > 0 || categories.length === 1}
                title={count > 0 ? "Pehle is category ke products hatayein" : "Delete"}
                onClick={() => onChange(categories.filter((_, j) => j !== i))}>🗑</button>
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex gap-2">
        <input className="input w-16" value={icon} onChange={(e) => setIcon(e.target.value)} />
        <input className="input max-w-xs" placeholder="Nayi category" value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn-primary" onClick={addCat}>Add</button>
      </div>
    </div>
  );
}
