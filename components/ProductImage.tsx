import type { Product } from "@/lib/products";

// Dummy placeholder image — baad mein <Image src=...> se replace karein
export default function ProductImage({ p, className = "" }: { p: Product; className?: string }) {
  return (
    <div
      role="img"
      aria-label={p.name}
      className={`flex aspect-square items-center justify-center ${className}`}
      style={{ background: `linear-gradient(135deg, hsl(${p.hue} 60% 88%), hsl(${p.hue} 45% 72%))` }}
    >
      <span aria-hidden="true" className="text-6xl drop-shadow-sm sm:text-7xl">{p.icon}</span>
    </div>
  );
}
