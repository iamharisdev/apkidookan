import { ogCard, ogSize } from "@/lib/og";
import { formatPrice } from "@/lib/config";
import { getProduct, products } from "@/lib/products";

export const alt = "ApkiDookan product";
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const p = getProduct((await params).slug);
  if (!p) return ogCard({ title: "Product" });
  const off = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  return ogCard({
    title: p.name,
    subtitle: p.description.length > 110 ? p.description.slice(0, 107) + "…" : p.description,
    price: formatPrice(p.price),
    oldPrice: p.oldPrice ? formatPrice(p.oldPrice) : undefined,
    badge: off > 0 ? `${off}% OFF` : undefined,
    hue: p.hue,
  });
}
