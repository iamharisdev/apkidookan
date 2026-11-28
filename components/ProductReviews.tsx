"use client";
import { useState } from "react";
import type { Review } from "@/lib/reviews";
import { formatDate } from "@/lib/reviews";
import Reveal from "./Reveal";

const PAGE = 4;

export function ReviewCard({ r, product }: { r: Review; product?: string }) {
  const initials = r.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  return (
    <div className="flex h-full flex-col rounded-2xl border border-stone-200 bg-white p-5 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className="text-lg leading-none text-amber-400" aria-label={`${r.rating} out of 5`}>
        {"★".repeat(r.rating)}<span className="text-stone-200">{"★".repeat(5 - r.rating)}</span>
      </div>
      <p className="mt-3 flex-1 whitespace-pre-line text-stone-700">&ldquo;{r.text}&rdquo;</p>
      {product && <p className="mt-3 text-xs font-medium text-brand-700">{product}</p>}
      <div className="mt-4 flex items-center gap-3 border-t pt-4">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-700 text-sm font-bold text-white">{initials}</span>
        <div className="text-sm">
          <p className="font-semibold">{r.name} <span className="ml-1 rounded-full bg-green-100 px-1.5 py-0.5 text-[10px] font-semibold text-green-700">✓ Customer</span></p>
          <p className="text-xs text-stone-500">{r.city ? `${r.city} · ` : ""}{formatDate(r.date)}</p>
        </div>
      </div>
    </div>
  );
}

export default function ProductReviews({ list }: { list: Review[] }) {
  const [shown, setShown] = useState(PAGE);
  const [filter, setFilter] = useState(0);
  const avg = list.length ? list.reduce((s, r) => s + r.rating, 0) / list.length : 0;
  const counts = [5, 4, 3, 2, 1].map((n) => ({ n, c: list.filter((r) => r.rating === n).length }));
  const visible = (filter ? list.filter((r) => r.rating === filter) : list).slice(0, shown);

  return (
    <section id="reviews" className="mt-14 scroll-mt-28">
      <Reveal><h2 className="mb-5 text-2xl font-extrabold">Customer reviews</h2></Reveal>
      {list.length === 0 ? (
        <div className="rounded-2xl bg-white p-8 text-center text-stone-500 shadow-soft">
          <span className="text-4xl">💬</span>
          <p className="mt-2">Is product ka abhi tak koi review nahi. Khareedne ke baad hum aap se review zaroor lenge!</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-[260px_1fr]">
          <div className="self-start rounded-2xl bg-white p-5 shadow-soft md:sticky md:top-28">
            <p className="text-5xl font-extrabold">{avg.toFixed(1)}</p>
            <p className="text-xl text-amber-400">{"★".repeat(Math.round(avg))}<span className="text-stone-200">{"★".repeat(5 - Math.round(avg))}</span></p>
            <p className="text-sm text-stone-500">{list.length} review{list.length > 1 ? "s" : ""}</p>
            <div className="mt-4 space-y-1.5">
              {counts.map(({ n, c }) => (
                <button key={n} onClick={() => { setFilter(filter === n ? 0 : n); setShown(PAGE); }} disabled={!c}
                  className={`flex w-full items-center gap-2 rounded-lg px-1 py-0.5 text-xs transition hover:bg-brand-50 disabled:opacity-40 ${filter === n ? "bg-brand-100" : ""}`}>
                  <span className="w-6">{n}★</span>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-stone-100">
                    <span className="block h-full rounded-full bg-amber-400 transition-all duration-700" style={{ width: `${(c / list.length) * 100}%` }} />
                  </span>
                  <span className="w-5 text-right text-stone-500">{c}</span>
                </button>
              ))}
            </div>
            {filter > 0 && <button onClick={() => setFilter(0)} className="mt-3 text-xs font-semibold text-brand-700">Sab dikhayein ✕</button>}
          </div>
          <div>
            <div className="grid gap-4 sm:grid-cols-2">
              {visible.map((r) => <div key={r.id} className="animate-fade-up"><ReviewCard r={r} /></div>)}
            </div>
            {visible.length < (filter ? counts.find((x) => x.n === filter)!.c : list.length) && (
              <button onClick={() => setShown(shown + PAGE)} className="btn-outline mt-4 w-full">Aur reviews dekhein</button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
