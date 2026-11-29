"use server";
import { headers } from "next/headers";
import { products } from "@/lib/products";
import { store } from "@/lib/config";
import { newOrderId, saveNewOrder } from "@/lib/order-store";
import { sendNewOrderEmail } from "@/lib/mailer";
import { rateLimit } from "@/lib/rate-limit";
import type { Order, OrderItem, PayMethod } from "@/lib/orders";

export type PlaceOrderInput = {
  name: string; phone: string; email?: string; address: string; city: string; postal?: string; notes?: string;
  pay: string;
  items: { id: string; qty: number }[];
  website?: string; // honeypot
};
export type PlaceOrderResult = { ok: true; id: string; total: number; pay: PayMethod } | { ok: false; error: string };

const s = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");

export async function placeOrder(input: PlaceOrderInput): Promise<PlaceOrderResult> {
  if (input?.website) return { ok: false, error: "Could not place the order." };
  // Spam se bachao: ek IP se 10 minute mein 5 orders, sab mila kar 60
  if (!(await rateLimit("order", 5, 10 * 60)) || !(await rateLimit("order-all", 60, 10 * 60, "*"))) {
    return { ok: false, error: "Too many orders — please try again later or contact us." };
  }

  const name = s(input.name, 80);
  const phone = s(input.phone, 20).replace(/[\s-]/g, "");
  const email = s(input.email, 120);
  const address = s(input.address, 300);
  const city = s(input.city, 60);
  const postal = s(input.postal, 12);
  const notes = typeof input.notes === "string" ? input.notes.trim().slice(0, 500) : "";
  const pay: PayMethod = input.pay === "card" || input.pay === "wallet" ? input.pay : "cod";

  if (!name) return { ok: false, error: "Please enter your name." };
  if (!/^03\d{9}$/.test(phone)) return { ok: false, error: "Please enter your phone number as 03XXXXXXXXX." };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "Please enter a valid email." };
  if (address.length < 5) return { ok: false, error: "Please enter your full address." };
  if (!city) return { ok: false, error: "Please select your city." };

  // Qeemat hamesha server ke catalog se — browser par bharosa nahi
  const items: OrderItem[] = [];
  for (const it of Array.isArray(input.items) ? input.items.slice(0, 50) : []) {
    const p = products.find((x) => x.id === String(it?.id));
    if (!p) continue;
    if (p.stock === 0) return { ok: false, error: `"${p.name}" is out of stock. Please remove it from your cart and try again.` };
    const qty = Math.min(p.stock, Math.max(1, Math.floor(Number(it.qty) || 1)));
    const ex = items.find((x) => x.id === p.id);
    if (ex) ex.qty = Math.min(p.stock, ex.qty + qty);
    else items.push({ id: p.id, name: p.name, price: p.price, qty, icon: p.icon });
  }
  if (!items.length) return { ok: false, error: "Your cart is empty." };

  const subtotal = items.reduce((t, i) => t + i.price * i.qty, 0);
  const shipping = subtotal >= store.freeShippingOver ? 0 : store.shippingFee;
  const now = new Date();
  const order: Order = {
    id: newOrderId(now),
    createdAt: now.toISOString(),
    status: "new",
    customer: { name, phone, address, city, ...(email ? { email } : {}), ...(postal ? { postal } : {}), ...(notes ? { notes } : {}) },
    items,
    subtotal,
    shipping,
    total: subtotal + shipping,
    payment: pay,
    paid: false,
    history: [{ status: "new", at: now.toISOString() }],
  };

  try {
    await saveNewOrder(order);
  } catch (e) {
    console.error("Order save fail", e);
    return { ok: false, error: `We could not save your order. Please try again or contact us: ${store.phone || store.email}` };
  }

  // Email fail ho to bhi order ho chuka hai — sirf log karo
  try {
    const h = await headers();
    const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
    const proto = h.get("x-forwarded-proto") || (host.startsWith("localhost") ? "http" : "https");
    await sendNewOrderEmail(order, `${proto}://${host}/admin/orders?id=${order.id}`);
  } catch (e) {
    console.error("Order email fail", order.id, e);
  }

  return { ok: true, id: order.id, total: order.total, pay };
}
