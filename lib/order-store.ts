// Sirf server par. Orders "data" branch mein, har mahine ki alag encrypted file: orders/2026-11.json
// (customer ka naam/phone/address — public repo mein koi parh na sake)
import { listRepoDir, readRepoFile, updateRepoFile } from "./repo-files";
import { open, seal } from "./secure-box";
import type { Order, OrderStatus } from "./orders";

const DIR = "orders";
const PURPOSE = "orders";

const monthOf = (d: Date) => `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
const fileOf = (month: string) => `${DIR}/${month}.json`;
const decode = (text: string | null) => open<Order[]>(PURPOSE, text, []);
const encode = (list: Order[]) => seal(PURPOSE, list);

// Order ID se mahina: AD-261128-XXXX → 2026-11
const monthFromId = (id: string) => {
  const m = /^AD-(\d{2})(\d{2})\d{2}-/.exec(id);
  if (!m) throw new Error("Invalid order ID.");
  return `20${m[1]}-${m[2]}`;
};

export function newOrderId(now = new Date()) {
  const ymd = now.toISOString().slice(2, 10).replace(/-/g, "");
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 0/O, 1/I jaise milte julte huroof nahi
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => chars[b % chars.length]).join("");
  return `AD-${ymd}-${rand}`;
}

export async function saveNewOrder(order: Order) {
  await updateRepoFile(fileOf(monthOf(new Date(order.createdAt))), "data", decode, (list) => [...list, order], encode, `New order ${order.id}`);
}

export async function listOrderMonths() {
  return (await listRepoDir(DIR, "data")).filter((f) => /^\d{4}-\d{2}\.json$/.test(f)).map((f) => f.slice(0, 7)).sort().reverse();
}

export async function loadOrders(month: string) {
  if (!/^\d{4}-\d{2}$/.test(month)) throw new Error("Invalid month.");
  const list = await decode((await readRepoFile(fileOf(month), "data")).text);
  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function updateOrder(id: string, patch: { status?: OrderStatus; courier?: string; adminNote?: string; paid?: boolean }) {
  let found = false;
  await updateRepoFile(fileOf(monthFromId(id)), "data", decode, (list) =>
    list.map((o) => {
      if (o.id !== id) return o;
      found = true;
      const next = { ...o };
      if (patch.status && patch.status !== o.status) {
        next.status = patch.status;
        next.history = [...o.history, { status: patch.status, at: new Date().toISOString() }];
      }
      if (patch.courier !== undefined) next.courier = patch.courier.slice(0, 120) || undefined;
      if (patch.adminNote !== undefined) next.adminNote = patch.adminNote.slice(0, 500) || undefined;
      if (patch.paid !== undefined) next.paid = patch.paid;
      return next;
    }), encode, `Order ${id} update`);
  if (!found) throw new Error("Order not found.");
}
