import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { categories, getCategory, products } from "@/lib/products";
import { store } from "@/lib/config";
import { breadcrumbJsonLd, categoryDescription, itemListJsonLd } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import ShopClient from "@/app/shop/ShopClient";

export function generateStaticParams() {
  return categories.map((c) => ({ id: c.id }));
}

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = getCategory((await params).id);
  if (!c) return { title: "Category not found" };
  const count = products.filter((p) => p.category === c.id).length;
  const title = `${c.name} — Online in Lahore & Pakistan`;
  const description = `${categoryDescription(c)} ${count} products · Cash on Delivery · ${store.returnDays}-day returns.`;
  return {
    title,
    description,
    alternates: { canonical: `/category/${c.id}` },
    openGraph: { images: ["/opengraph-image"], url: `/category/${c.id}`, title: `${c.name} | ${store.name}`, description },
  };
}

export default async function CategoryPage({ params }: Props) {
  const c = getCategory((await params).id);
  if (!c) notFound();
  const list = products.filter((p) => p.category === c.id);
  return (
    <>
      <JsonLd data={[
        itemListJsonLd(list),
        breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Shop", path: "/shop" }, { name: c.name, path: `/category/${c.id}` }]),
      ]} />
      <Suspense fallback={<div className="container-x py-10">Loading...</div>}>
        <ShopClient fixedCat={c.id} intro={categoryDescription(c)} />
      </Suspense>
    </>
  );
}
