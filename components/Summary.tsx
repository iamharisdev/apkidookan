import { formatPrice, store } from "@/lib/config";

export default function Summary({ subtotal, shipping, children }: { subtotal: number; shipping: number; children?: React.ReactNode }) {
  return (
    <div className="h-fit rounded-xl border border-stone-200 bg-white p-5 lg:sticky lg:top-24">
      <h2 className="mb-4 text-lg font-bold">Order summary</h2>
      <div className="space-y-2 text-sm">
        <Row l="Subtotal" r={formatPrice(subtotal)} />
        <Row l="Shipping" r={shipping ? formatPrice(shipping) : "FREE"} />
        {shipping > 0 && <p className="text-xs text-brand-700">Rs {(store.freeShippingOver - subtotal).toLocaleString()} aur add karein free delivery ke liye</p>}
        <div className="border-t pt-2"><Row l="Total" r={formatPrice(subtotal + shipping)} bold /></div>
      </div>
      {children}
    </div>
  );
}
const Row = ({ l, r, bold }: { l: string; r: string; bold?: boolean }) => (
  <div className={`flex justify-between ${bold ? "text-base font-bold" : ""}`}><span>{l}</span><span>{r}</span></div>
);
