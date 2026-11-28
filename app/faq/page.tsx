import type { Metadata } from "next";
import Link from "next/link";
import { store } from "@/lib/config";
import { breadcrumbJsonLd, faqJsonLd, faqs } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";

export const metadata: Metadata = {
  title: "FAQ — Delivery, Cash on Delivery, Returns",
  description: `${store.name} ke aam sawal: delivery kitne din mein, delivery charges, Cash on Delivery, ${store.returnDays} din wapsi aur order tracking.`,
  alternates: { canonical: "/faq" },
  openGraph: { images: ["/opengraph-image"], url: "/faq" },
};

export default function FaqPage() {
  return (
    <div className="container-x max-w-3xl py-12">
      <JsonLd data={[faqJsonLd(), breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "FAQ", path: "/faq" }])]} />
      <h1 className="text-3xl font-extrabold md:text-4xl">Aam sawal (FAQ)</h1>
      <p className="mt-2 text-stone-600">{store.name} se khareedari ke baare mein zaroori maloomat.</p>
      <div className="mt-8 space-y-3">
        {faqs.map((f, i) => (
          <details key={f.q} open={i === 0} className="group rounded-2xl border border-stone-200 bg-white p-5 shadow-soft">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-lg font-semibold">
              <h2 className="text-lg">{f.q}</h2><span className="text-2xl text-brand-600 transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 text-stone-700">{f.a}</p>
          </details>
        ))}
      </div>
      <div className="mt-10 rounded-2xl bg-brand-900 p-6 text-white">
        <p className="text-lg font-bold">Aap ka sawal yahan nahi?</p>
        <p className="mt-1 text-brand-100">Hum se poochein — hum jaldi jawab dete hain.</p>
        <Link href="/contact" className="btn mt-4 bg-white text-brand-900 hover:bg-brand-100">Rabta karein</Link>
      </div>
    </div>
  );
}
