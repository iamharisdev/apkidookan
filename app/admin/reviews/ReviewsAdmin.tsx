"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { Review } from "@/lib/reviews";
import { formatDate } from "@/lib/reviews";
import { store } from "@/lib/config";
import { approveReviewAction, createReviewLink, deleteReviewAction, rejectReviewAction } from "../actions";

type P = { id: string; name: string; icon: string };
type Props = { pending: (Review & { tokenId: string })[]; approved: Review[]; products: P[]; mode: "github" | "local" };

// "0300 1234567" / "+92 300..." → "923001234567"
const waNumber = (s: string) => {
  const d = s.replace(/\D/g, "");
  if (!d) return "";
  if (d.startsWith("0")) return "92" + d.slice(1);
  return d;
};

const Stars = ({ n }: { n: number }) => <span className="text-amber-400">{"★".repeat(n)}<span className="text-stone-200">{"★".repeat(5 - n)}</span></span>;

export default function ReviewsAdmin({ pending, approved, products, mode }: Props) {
  const router = useRouter();
  const [busy, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const productName = (id: string) => (id ? products.find((p) => p.id === id)?.name ?? "(hataya gaya product)" : "Poori dukaan");

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, okText: string) =>
    start(async () => {
      setMsg(null);
      const r = await fn();
      setMsg(r.ok ? { ok: true, text: okText } : { ok: false, text: r.error ?? "Error" });
      if (r.ok) router.refresh();
    });

  const live = mode === "github" ? " Website par 1–2 minute mein dikhega." : "";

  return (
    <div className="container-x py-8">
      <div className="sticky top-[92px] z-30 -mx-4 mb-6 flex flex-wrap items-center gap-3 border-b bg-brand-50/95 px-4 py-3 backdrop-blur">
        <h1 className="mr-auto text-2xl font-bold">⭐ Reviews</h1>
        {msg && <p className={`w-full text-sm ${msg.ok ? "text-green-700" : "text-red-600"}`}>{msg.text}</p>}
      </div>

      <LinkMaker products={products} />

      <section className="mt-8">
        <h2 className="mb-3 text-xl font-bold">Naye reviews — approve karein <span className="rounded-full bg-amber-100 px-2 py-0.5 text-sm text-amber-800">{pending.length}</span></h2>
        {pending.length === 0 ? <p className="rounded-2xl bg-white p-6 text-center text-stone-500 shadow-soft">Abhi koi naya review nahi aaya.</p> : (
          <div className="space-y-3">
            {pending.map((r) => (
              <div key={r.id} className="rounded-2xl border-2 border-amber-200 bg-white p-4 shadow-soft">
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <b>{r.name}</b>{r.city && <span className="text-stone-500">· {r.city}</span>}
                  <Stars n={r.rating} /><span className="text-stone-400">· {formatDate(r.date)}</span>
                  <span className="ml-auto rounded-full bg-stone-100 px-2 py-0.5 text-xs">{productName(r.productId)}</span>
                </div>
                <p className="mt-2 whitespace-pre-line text-stone-700">{r.text}</p>
                <div className="mt-3 flex gap-2">
                  <button disabled={busy} className="btn bg-green-600 py-2 text-white hover:bg-green-700" onClick={() => run(() => approveReviewAction(r.id), "✅ Approve ho gaya." + live)}>✓ Approve</button>
                  <button disabled={busy} className="btn border border-red-200 py-2 text-red-600 hover:bg-red-50"
                    onClick={() => confirm("Ye review reject (delete) karein?") && run(() => rejectReviewAction(r.id), "Review reject kar diya.")}>✕ Reject</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-10">
        <h2 className="mb-3 text-xl font-bold">Website par dikh rahe reviews <span className="text-base font-normal text-stone-500">({approved.length})</span></h2>
        {approved.length === 0 ? <p className="rounded-2xl bg-white p-6 text-center text-stone-500 shadow-soft">Abhi koi approved review nahi.</p> : (
          <div className="divide-y rounded-2xl bg-white shadow-soft">
            {approved.slice().sort((a, b) => b.date.localeCompare(a.date)).map((r) => (
              <div key={r.id} className="flex flex-wrap items-start gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <b>{r.name}</b>{r.city && <span className="text-stone-500">· {r.city}</span>}<Stars n={r.rating} />
                    <span className="text-stone-400">· {formatDate(r.date)} · {productName(r.productId)}</span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-stone-600">{r.text}</p>
                </div>
                <button disabled={busy} className="px-2 text-red-600 hover:text-red-800" aria-label="Hatayein"
                  onClick={() => confirm("Ye review website se hatayein?") && run(() => deleteReviewAction(r.id), "Review hata diya." + live)}>🗑</button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function LinkMaker({ products }: { products: P[] }) {
  const [productId, setProductId] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [link, setLink] = useState("");
  const [err, setErr] = useState("");
  const [copied, setCopied] = useState(false);
  const [busy, start] = useTransition();

  const make = () =>
    start(async () => {
      setErr(""); setLink(""); setCopied(false);
      const r = await createReviewLink(productId, name);
      if (r.ok) setLink(window.location.origin + r.path);
      else setErr(r.error);
    });

  const product = products.find((p) => p.id === productId);
  const message = `Assalam o Alaikum${name ? ` ${name}` : ""}! ${store.name} se shopping ka shukriya 🙏\n` +
    `${product ? `"${product.name}"` : "Hamari dukaan"} ke baare mein apna review zaroor dein:\n${link}`;
  const wa = `https://wa.me/${waNumber(phone)}?text=${encodeURIComponent(message)}`;

  return (
    <section className="rounded-2xl bg-white p-5 shadow-soft">
      <h2 className="text-xl font-bold">🔗 Customer se review mangwayein</h2>
      <p className="mt-1 text-sm text-stone-500">Har customer ke liye alag private link banayein. Link sirf ek dafa kaam karega aur 30 din mein expire ho jayega.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <label className="block text-sm"><span className="mb-1 block font-medium">Product</span>
          <select className="input" value={productId} onChange={(e) => { setProductId(e.target.value); setLink(""); }}>
            <option value="">🏠 Poori dukaan (general review)</option>
            {products.map((p) => <option key={p.id} value={p.id}>{p.icon} {p.name}</option>)}
          </select>
        </label>
        <label className="block text-sm"><span className="mb-1 block font-medium">Customer ka naam</span>
          <input className="input" value={name} maxLength={60} onChange={(e) => { setName(e.target.value); setLink(""); }} placeholder="e.g. Ahmed" />
        </label>
        <label className="block text-sm"><span className="mb-1 block font-medium">WhatsApp number (optional)</span>
          <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0300 1234567" inputMode="tel" />
        </label>
      </div>
      <button className="btn-primary mt-4" disabled={busy} onClick={make}>{busy ? "Ban raha hai..." : "Link banayein"}</button>
      {err && <p className="mt-3 text-sm text-red-600">{err}</p>}
      {link && (
        <div className="mt-4 animate-fade-up rounded-xl border-2 border-dashed border-brand-200 bg-brand-50 p-3">
          <p className="break-all font-mono text-xs text-stone-600">{link}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className="btn-outline py-2" onClick={async () => { await navigator.clipboard.writeText(link); setCopied(true); }}>{copied ? "✓ Copy ho gaya" : "📋 Link copy"}</button>
            <a className="btn bg-[#25D366] py-2 text-white hover:brightness-95" href={wa} target="_blank" rel="noopener noreferrer">💬 WhatsApp par bhejein</a>
          </div>
          <p className="mt-2 text-xs text-stone-500">Number nahi diya to WhatsApp khulne par contact khud chunein. Number kahin save nahi hota.</p>
        </div>
      )}
    </section>
  );
}
