// Order ki shakal — server aur admin UI dono use karte hain (koi secret nahi).

export type OrderStatus = "new" | "confirmed" | "dispatched" | "delivered" | "cancelled";
export type PayMethod = "cod" | "card" | "wallet";

export type OrderItem = { id: string; name: string; price: number; qty: number; icon: string };

export type Order = {
  id: string; // AD-261128-7F3K
  createdAt: string; // ISO
  status: OrderStatus;
  customer: { name: string; phone: string; email?: string; address: string; city: string; postal?: string; notes?: string };
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  payment: PayMethod;
  paid: boolean;
  courier?: string; // e.g. "TCS — 123456789"
  adminNote?: string;
  history: { status: OrderStatus; at: string }[];
};

export const statusInfo: Record<OrderStatus, { label: string; icon: string; cls: string }> = {
  new: { label: "New", icon: "🆕", cls: "bg-amber-100 text-amber-800 border-amber-200" },
  confirmed: { label: "Confirmed", icon: "📞", cls: "bg-blue-100 text-blue-800 border-blue-200" },
  dispatched: { label: "Dispatched", icon: "🚚", cls: "bg-violet-100 text-violet-800 border-violet-200" },
  delivered: { label: "Delivered", icon: "✅", cls: "bg-green-100 text-green-800 border-green-200" },
  cancelled: { label: "Cancelled", icon: "✕", cls: "bg-stone-200 text-stone-600 border-stone-300" },
};

export const statusFlow: OrderStatus[] = ["new", "confirmed", "dispatched", "delivered"];

export const payLabel: Record<PayMethod, string> = {
  cod: "💵 Cash on Delivery",
  card: "💳 Card (payment pending)",
  wallet: "📱 JazzCash / Easypaisa (payment pending)",
};
