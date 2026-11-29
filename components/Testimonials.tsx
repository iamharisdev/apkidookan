"use client";
import { useRef } from "react";
import { reviews } from "@/lib/reviews";
import { products } from "@/lib/products";
import { ReviewCard } from "./ProductReviews";
import Reveal from "./Reveal";

// Home page: "Customers kya kehte hain" — sirf asli (approved) reviews. Koi na ho to kuch nahi dikhta.
export default function Testimonials() {
  const row = useRef<HTMLDivElement>(null);
  const list = reviews.filter((r) => r.rating >= 4).slice(0, 10);
  if (!list.length) return null;
  const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
  const scroll = (dir: number) => row.current?.scrollBy({ left: dir * row.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <section className="container-x pb-16">
      <Reveal className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-brand-600">Reviews</p>
          <h2 className="mt-1 text-3xl font-extrabold">What our customers say 💬</h2>
          <p className="mt-1 text-sm text-stone-500"><span className="text-amber-400">★</span> {avg.toFixed(1)} average · {reviews.length} review{reviews.length > 1 ? "s" : ""}</p>
        </div>
        {list.length > 1 && (
          <div className="flex gap-2">
            <button onClick={() => scroll(-1)} aria-label="Previous" className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-300 bg-white transition hover:border-brand-500 hover:bg-brand-50">‹</button>
            <button onClick={() => scroll(1)} aria-label="Next" className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-300 bg-white transition hover:border-brand-500 hover:bg-brand-50">›</button>
          </div>
        )}
      </Reveal>
      <div ref={row} className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4">
        {list.map((r) => (
          <div key={r.id} className="w-[85%] shrink-0 snap-start sm:w-[45%] lg:w-[31%]">
            <ReviewCard r={r} product={r.productId ? products.find((p) => p.id === r.productId)?.name : undefined} />
          </div>
        ))}
      </div>
    </section>
  );
}
