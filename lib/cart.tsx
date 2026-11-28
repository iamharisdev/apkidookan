"use client";
import { createContext, useContext, useEffect, useRef, useState, ReactNode } from "react";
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
  toast: Toast | null;
  drawerOpen: boolean;
  setDrawerOpen: (v: boolean) => void;
};

export type Toast = { key: number; msg: string; productId?: string; action?: "cart" };

const CartContext = createContext<Ctx | null>(null);
const KEY = "dukaan-cart-v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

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

  const timer = useRef<ReturnType<typeof setTimeout>>();
  const flash = (t: Omit<Toast, "key">) => {
    clearTimeout(timer.current);
    setToast({ ...t, key: Date.now() });
    timer.current = setTimeout(() => setToast(null), 2500);
  };

  const add = (id: string, qty = 1) => {
    const p = products.find((x) => x.id === id);
    if (!p || p.stock === 0) return;
    setItems((prev) => {
      const ex = prev.find((i) => i.id === id);
      if (ex) return prev.map((i) => (i.id === id ? { ...i, qty: Math.min(i.qty + qty, p.stock) } : i));
      return [...prev, { id, qty: Math.min(qty, p.stock) }];
    });
    flash({ msg: "Cart mein add ho gaya", productId: id, action: "cart" });
  };
  const setQty = (id: string, qty: number) => {
    const p = products.find((x) => x.id === id);
    if (qty <= 0) return remove(id);
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, qty: Math.min(qty, p?.stock ?? qty) } : i)));
  };
  const remove = (id: string) => setItems((prev) => prev.filter((i) => i.id !== id));
  const clear = () => setItems([]);
  const toggleWish = (id: string) => {
    const has = wishlist.includes(id);
    setWishlist((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id]));
    flash({ msg: has ? "Wishlist se hata diya" : "Wishlist mein add ho gaya ❤️", productId: id });
  };

  const count = items.reduce((s, i) => s + i.qty, 0);
  const subtotal = items.reduce((s, i) => s + (products.find((p) => p.id === i.id)?.price ?? 0) * i.qty, 0);

  return (
    <CartContext.Provider value={{ items, add, setQty, remove, clear, count, subtotal, wishlist, toggleWish, toast, drawerOpen, setDrawerOpen }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const c = useContext(CartContext);
  if (!c) throw new Error("useCart must be inside CartProvider");
  return c;
};
