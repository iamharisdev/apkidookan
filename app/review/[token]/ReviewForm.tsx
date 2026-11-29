"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { submitReview } from "../actions";

const labels = ["", "Poor 😞", "Fair 😕", "Okay 🙂", "Good 😊", "Excellent! 🤩"];

function Submit() {
  const { pending } = useFormStatus();
  return <button className="btn-primary w-full py-3 text-base" disabled={pending}>{pending ? "Submitting..." : "Submit review"}</button>;
}

type Props = { token: string; name: string; product: { name: string; icon: string; hue: number } | null; storeName: string };

export default function ReviewForm({ token, name, product, storeName }: Props) {
  const [state, action] = useActionState(submitReview, null);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [text, setText] = useState("");
  const shown = hover || rating;

  if (state?.ok) {
    return (
      <div className="container-x flex justify-center py-20">
        <div className="max-w-md animate-fade-up rounded-3xl bg-white p-8 text-center shadow-soft">
          <span className="inline-block animate-pop text-6xl">🎉</span>
          <h1 className="mt-4 text-2xl font-extrabold">Thank you!</h1>
          <p className="mt-2 text-stone-600">We've received your review. It will appear on the website once it's been checked.</p>
          <Link href="/shop" className="btn-primary mt-6">Continue shopping</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-x flex justify-center py-12">
      <form action={action} className="w-full max-w-lg animate-fade-up space-y-5 rounded-3xl bg-white p-6 shadow-soft sm:p-8">
        <input type="hidden" name="token" value={token} />
        <input type="hidden" name="rating" value={rating} />
        {/* bots ke liye — insaan ko nazar nahi aata */}
        <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

        <div className="text-center">
          {product ? (
            <>
              <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl text-5xl shadow-soft" style={{ background: `linear-gradient(135deg, hsl(${product.hue} 70% 92%), hsl(${product.hue} 50% 76%))` }}>{product.icon}</span>
              <p className="mt-3 text-sm text-stone-500">Your review of</p>
              <h1 className="text-2xl font-extrabold">{product.name}</h1>
            </>
          ) : (
            <>
              <span className="text-5xl">🏠</span>
              <h1 className="mt-2 text-2xl font-extrabold">How was your experience with {storeName}?</h1>
            </>
          )}
        </div>

        <div className="text-center">
          <p className="mb-2 text-sm font-semibold">How many stars would you give?</p>
          <div className="flex justify-center gap-1" onMouseLeave={() => setHover(0)} role="radiogroup" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star`}
                onMouseEnter={() => setHover(n)} onClick={() => setRating(n)}
                className={`text-4xl transition duration-150 hover:scale-125 sm:text-5xl ${n <= shown ? "text-amber-400 drop-shadow" : "text-stone-200"}`}>★</button>
            ))}
          </div>
          <p key={shown} className="mt-1 h-5 animate-fade-up text-sm font-medium text-stone-600">{labels[shown]}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm"><span className="mb-1 block font-medium">Your name *</span>
            <input name="name" defaultValue={name} required maxLength={60} className="input" /></label>
          <label className="block text-sm"><span className="mb-1 block font-medium">City</span>
            <input name="city" maxLength={40} placeholder="e.g. Lahore" className="input" /></label>
        </div>
        <label className="block text-sm"><span className="mb-1 block font-medium">Your review *</span>
          <textarea name="text" required rows={4} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)}
            placeholder="How did you like the product? How was the delivery?" className="input" />
          <span className="mt-1 block text-right text-xs text-stone-400">{text.length}/1000</span>
        </label>

        {state?.error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
        <Submit />
        <p className="text-center text-xs text-stone-400">🔒 This form is just for you. Your review will appear on the website once it's been checked.</p>
      </form>
    </div>
  );
}
