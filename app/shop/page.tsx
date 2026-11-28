import type { Metadata } from "next";
import { Suspense } from "react";
import ShopClient from "./ShopClient";
import { store } from "@/lib/config";

type SP = { q?: string; cat?: string; wish?: string };

export function generateMetadata({ searchParams }: { searchParams: SP }): Metadata {
  // Search / wishlist / purane ?cat= link — index na ho (duplicate content), asal page ki taraf canonical
  const filtered = !!(searchParams.q || searchParams.wish);
  return {
    title: "Shop — All Products",
    description: `${store.name} ke tamam products: wood furniture, decor, kitchen, lighting, wiring aur appliances. Lahore se poore Pakistan mein delivery, Cash on Delivery.`,
    alternates: { canonical: searchParams.cat && !searchParams.q ? `/category/${searchParams.cat}` : "/shop" },
    openGraph: { images: ["/opengraph-image"], url: "/shop" },
    ...(filtered ? { robots: { index: false, follow: true } } : {}),
  };
}

export default function ShopPage() {
  return <Suspense fallback={<div className="container-x py-10">Loading...</div>}><ShopClient /></Suspense>;
}
