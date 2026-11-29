import type { Metadata } from "next";
import Link from "next/link";
import { isTokenUsed, verifyReviewToken } from "@/lib/review-store";
import { products } from "@/lib/products";
import { store } from "@/lib/config";
import ReviewForm from "./ReviewForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Leave a review", robots: { index: false, follow: false } };

function Message({ icon, title, text }: { icon: string; title: string; text: string }) {
  return (
    <div className="container-x flex justify-center py-20">
      <div className="max-w-md rounded-3xl bg-white p-8 text-center shadow-soft">
        <span className="text-5xl">{icon}</span>
        <h1 className="mt-4 text-2xl font-extrabold">{title}</h1>
        <p className="mt-2 text-stone-600">{text}</p>
        <Link href="/" className="btn-primary mt-6">Go to {store.name}</Link>
      </div>
    </div>
  );
}

export default async function ReviewPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const data = await verifyReviewToken(decodeURIComponent(token));
  if (!data) return <Message icon="🔒" title="Invalid link" text="This review link is invalid or has expired. Please ask the store for a new link." />;

  let used = false;
  try { used = await isTokenUsed(data.t); } catch { /* check na ho sake to form dikhao — submit par dobara check hota hai */ }
  if (used) return <Message icon="✅" title="Review already received" text="A review has already been submitted with this link. Thank you!" />;

  const p = data.p ? products.find((x) => x.id === data.p) : undefined;
  return <ReviewForm token={token} name={data.n} product={p ? { name: p.name, icon: p.icon, hue: p.hue } : null} storeName={store.name} />;
}
