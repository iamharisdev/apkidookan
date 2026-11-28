"use client";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { products } from "./products";

type CartItem = { id: string; qty: number };
type Ctx = {
  items: CartItem[];
  add: (id: string, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  count: number;
  subtotal: number;
  wishlist: string[];
  toggleWish: (id: string) => void;
  toast: string | null;
};

const CartContext = createContext<Ctx | null>(null);
const KEY = "dukaan-cart-v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || "{}");
      setItems(s.items || []);
      setWishlist(s.wishlist || []);
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(KEY, JSON.stringify({ items, wishlist })); } catch {}
  }, [items, wishlist, loaded]);

  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(null), 2000); };

  const add = (id: string, qty = 1) => {
    const p = products.find((x) => x.id === id);
    if (!p || p.stock === 0) return;
    setItems((prev) => {
      const ex = prev.find((i) => i.id === id);
      if (ex) return prev.map((i) => (i.id === id ? { ...i, qty: Math.min(i.qty + qty, p.stock) } : i));
      return [...prev, { id, qty: Math.min(qty, p.stock) }];
    });
    flash(`${p.name} cart mein add ho gaya`);
  };
  const setQty = (id: string, qty: number) => {
    const p = products.find((x) => x.id === id);
    if (qty <= 0) return remove(id);
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, qty: Math.min(qty, p?.stock ?? qty) } : i)));
  };
  const remove = (id: string) => setItems((prev) => prev.filter((i) => i.id !== id));
  const clear = () => setItems([]);
  const toggleWish = (id: string) =>
    setWishlist((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id]));

  const count = items.reduce((s, i) => s + i.qty, 0);
  const subtotal = items.reduce((s, i) => s + (products.find((p) => p.id === i.id)?.price ?? 0) * i.qty, 0);

  return (
    <CartContext.Provider value={{ items, add, setQty, remove, clear, count, subtotal, wishlist, toggleWish, toast }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const c = useContext(CartContext);
  if (!c) throw new Error("useCart must be inside CartProvider");
  return c;
};
