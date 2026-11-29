import type { Metadata } from "next";
import { Suspense } from "react";
import ShopClient from "./ShopClient";
import { store } from "@/lib/config";

type SP = { q?: string; cat?: string; wish?: string };

export async function generateMetadata({ searchParams: sp }: { searchParams: Promise<SP> }): Promise<Metadata> {
  const searchParams = await sp;
  // Search / wishlist / purane ?cat= link — index na ho (duplicate content), asal page ki taraf canonical
  const filtered = !!(searchParams.q || searchParams.wish);
  return {
    title: "Shop — All Products",
    description: `All ${store.name} products: wood furniture, decor, kitchen, lighting, wiring and appliances. Delivered across Pakistan from Lahore, Cash on Delivery.`,
    alternates: { canonical: searchParams.cat && !searchParams.q ? `/category/${searchParams.cat}` : "/shop" },
    openGraph: { images: ["/opengraph-image"], url: "/shop" },
    ...(filtered ? { robots: { index: false, follow: true } } : {}),
  };
}

export default function ShopPage() {
  return <Suspense fallback={<div className="container-x py-10">Loading...</div>}><ShopClient /></Suspense>;
}
