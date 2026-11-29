"use client";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { formatPrice, store } from "@/lib/config";
import { payLabel, statusFlow, statusInfo, type Order, type OrderStatus } from "@/lib/orders";
import { updateOrderAction } from "../actions";

type Props = { orders: Order[]; month: string; months: string[]; openId?: string; mailReady: boolean };

const fmtTime = (iso: string) => new Date(iso).toLocaleString("en-PK", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const monthName = (m: string) => new Date(m + "-01T00:00:00").toLocaleDateString("en-PK", { month: "long", year: "numeric" });
const waNum = (phone: string) => "92" + phone.replace(/\D/g, "").replace(/^0/, "");

function Badge({ s }: { s: OrderStatus }) {
  const i = statusInfo[s];
  return <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold ${i.cls}`}>{i.icon} {i.label}</span>;
}

export default function OrdersAdmin({ orders, month, months, openId, mailReady }: Props) {
  const router = useRouter();
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(openId ?? null);

  useEffect(() => {
    if (openId) document.getElementById(openId)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [openId]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: orders.length };
    for (const o of orders) c[o.status] = (c[o.status] ?? 0) + 1;
    return c;
  }, [orders]);

  const list = orders.filter((o) => {
    if (filter !== "all" && o.status !== filter) return false;
    const t = q.trim().toLowerCase();
    if (!t) return true;
    return [o.id, o.customer.name, o.customer.phone, o.customer.city].some((x) => x.toLowerCase().includes(t));
  });

  const today = new Date().toDateString();
  const live = orders.filter((o) => o.status !== "cancelled");
  const stats = [
    ["🆕", "New (needs action)", String(counts.new ?? 0)],
    ["📅", "Today's orders", String(orders.filter((o) => new Date(o.createdAt).toDateString() === today).length)],
    ["🚚", "Awaiting dispatch", String(counts.confirmed ?? 0)],
    ["💰", "Sales this month", formatPrice(live.reduce((s, o) => s + o.total, 0))],
  ];

  return (
    <div className="container-x py-8">
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-2xl font-bold">🧾 Orders</h1>
        <select className="input w-auto" value={month} onChange={(e) => router.push(`/admin/orders?month=${e.target.value}`)}>
          {months.map((m) => <option key={m} value={m}>{monthName(m)}</option>)}
        </select>
        <button className="btn-outline py-2" onClick={() => router.refresh()}>↻ Refresh</button>
      </div>

      {!mailReady && (
        <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          ✉️ New-order emails are off — set <code>SMTP_USER</code> and <code>SMTP_PASS</code> in Vercel (see README).
        </p>
      )}

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([i, l, v]) => (
          <div key={l} className="rounded-2xl bg-white p-4 shadow-soft">
            <p className="text-sm text-stone-500">{i} {l}</p>
            <p className="mt-1 text-2xl font-extrabold">{v}</p>
          </div>
        ))}
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {(["all", "new", "confirmed", "dispatched", "delivered", "cancelled"] as const).map((s) => (
          <button key={s} onClick={() => setFilter(s)} className={`chip ${filter === s ? "chip-active" : ""}`}>
            {s === "all" ? "All" : `${statusInfo[s].icon} ${statusInfo[s].label}`} <span className="opacity-70">({counts[s] ?? 0})</span>
          </button>
        ))}
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, phone, order ID, city..." className="input ml-auto max-w-xs" />
      </div>

      {list.length === 0 ? (
        <div className="rounded-2xl bg-white p-10 text-center text-stone-500 shadow-soft">
          <span className="text-4xl">📭</span>
          <p className="mt-2">{orders.length ? "No orders match this filter." : `No orders yet in ${monthName(month)}.`}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {list.map((o) => (
            <div key={o.id} id={o.id} className={`scroll-mt-32 overflow-hidden rounded-2xl bg-white shadow-soft ${o.status === "new" ? "ring-2 ring-amber-300" : ""}`}>
              <button onClick={() => setOpen(open === o.id ? null : o.id)} className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 p-4 text-left transition hover:bg-brand-50/50">
                <span className="font-mono text-sm font-bold">{o.id}</span>
                <Badge s={o.status} />
                <span className="min-w-0 flex-1 truncate text-sm"><b>{o.customer.name}</b> · {o.customer.city}</span>
                <span className="text-xs text-stone-500">{o.items.reduce((s, i) => s + i.qty, 0)} items · {fmtTime(o.createdAt)}</span>
                <span className="font-extrabold text-brand-700">{formatPrice(o.total)}</span>
                <span className="text-stone-400">{open === o.id ? "▲" : "▼"}</span>
              </button>
              {open === o.id && <OrderDetail o={o} onSaved={() => router.refresh()} />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function OrderDetail({ o, onSaved }: { o: Order; onSaved: () => void }) {
  const [busy, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [courier, setCourier] = useState(o.courier ?? "");
  const [note, setNote] = useState(o.adminNote ?? "");
  const [copied, setCopied] = useState(false);
  const c = o.customer;
  const fullAddress = `${c.name}\n${c.phone}\n${c.address}, ${c.city}${c.postal ? ` ${c.postal}` : ""}`;

  const save = (patch: Parameters<typeof updateOrderAction>[1], ok: string) =>
    start(async () => {
      setMsg(null);
      const r = await updateOrderAction(o.id, patch);
      setMsg(r.ok ? { ok: true, text: ok } : { ok: false, text: r.error });
      if (r.ok) onSaved();
    });

  const idx = statusFlow.indexOf(o.status);
  const next = idx >= 0 && idx < statusFlow.length - 1 ? statusFlow[idx + 1] : null;

  const waText: Record<string, string> = {
    new: `Hello ${c.name}! We've received your ${store.name} order ${o.id} (${formatPrice(o.total)}). Please reply to this message to confirm it. Thank you!`,
    confirmed: `Hello ${c.name}! Your order ${o.id} is confirmed and will be dispatched soon. — ${store.name}`,
    dispatched: `Hello ${c.name}! Your order ${o.id} has been dispatched 🚚${o.courier ? `\nCourier / Tracking: ${o.courier}` : ""}\n— ${store.name}`,
    delivered: `Hello ${c.name}! We hope you're happy with order ${o.id}. Thank you for shopping with ${store.name}! 🙏`,
    cancelled: `Hello ${c.name}, your order ${o.id} has been cancelled. Let us know if you have any questions. — ${store.name}`,
  };

  return (
    <div className="grid gap-6 border-t bg-stone-50/60 p-4 md:grid-cols-[1fr_320px]">
      <div className="space-y-5">
        <section>
          <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-stone-500">Items</h3>
          <div className="divide-y rounded-xl bg-white">
            {o.items.map((i) => (
              <div key={i.id} className="flex items-center gap-3 p-3 text-sm">
                <span className="text-2xl">{i.icon}</span>
                <span className="flex-1">{i.name}</span>
                <span className="text-stone-500">{formatPrice(i.price)} × <b className="text-ink">{i.qty}</b></span>
                <span className="w-24 text-right font-semibold">{formatPrice(i.price * i.qty)}</span>
              </div>
            ))}
            <div className="space-y-1 p-3 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(o.subtotal)}</span></div>
              <div className="flex justify-between"><span>Shipping</span><span>{o.shipping ? formatPrice(o.shipping) : "FREE"}</span></div>
              <div className="flex justify-between text-base font-extrabold"><span>Total</span><span>{formatPrice(o.total)}</span></div>
            </div>
          </div>
          <p className="mt-2 text-sm">
            {payLabel[o.payment]} ·{" "}
            <label className="inline-flex cursor-pointer items-center gap-1.5 font-semibold">
              <input type="checkbox" checked={o.paid} disabled={busy} onChange={(e) => save({ paid: e.target.checked }, e.target.checked ? "Marked as paid." : "Marked as unpaid.")} className="h-4 w-4 accent-green-600" />
              {o.paid ? <span className="text-green-700">✓ Payment received</span> : <span className="text-stone-600">Payment received?</span>}
            </label>
          </p>
        </section>

        <section>
          <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-stone-500">Customer</h3>
          <div className="rounded-xl bg-white p-3 text-sm leading-7">
            <p className="text-base font-bold">{c.name}</p>
            <p>📞 <a href={`tel:${c.phone}`} className="font-medium text-brand-700 hover:underline">{c.phone}</a>{c.email && <> · ✉️ <a href={`mailto:${c.email}`} className="text-brand-700 hover:underline">{c.email}</a></>}</p>
            <p>📍 {c.address}, <b>{c.city}</b>{c.postal ? ` ${c.postal}` : ""}</p>
            {c.notes && <p className="mt-1 rounded-lg bg-amber-50 px-2 py-1">📝 {c.notes}</p>}
            <div className="mt-2 flex flex-wrap gap-2">
              <a href={`https://wa.me/${waNum(c.phone)}?text=${encodeURIComponent(waText[o.status])}`} target="_blank" rel="noopener noreferrer"
                className="btn bg-[#25D366] py-1.5 text-white hover:brightness-95">💬 WhatsApp</a>
              <button className="btn-outline py-1.5" onClick={async () => { await navigator.clipboard.writeText(fullAddress); setCopied(true); }}>{copied ? "✓ Copied" : "📋 Copy address"}</button>
            </div>
          </div>
        </section>
      </div>

      <aside className="space-y-4">
        <section className="rounded-xl bg-white p-3">
          <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-stone-500">Status</h3>
          <ol className="mb-3 space-y-1 text-sm">
            {o.history.map((h, k) => (
              <li key={k} className="flex items-center gap-2"><Badge s={h.status} /><span className="text-xs text-stone-500">{fmtTime(h.at)}</span></li>
            ))}
          </ol>
          {next && o.status !== "cancelled" && (
            <button disabled={busy} className="btn-primary w-full" onClick={() => save({ status: next, courier }, `Marked as ${statusInfo[next].label}. Send the customer a WhatsApp update.`)}>
              {statusInfo[next].icon} {next === "confirmed" ? "Confirm order" : next === "dispatched" ? "Mark as dispatched" : "Mark as delivered"}
            </button>
          )}
          <div className="mt-2 flex flex-wrap gap-2 text-xs">
            {o.status !== "cancelled" ? (
              <button disabled={busy} className="text-red-600 hover:underline" onClick={() => confirm(`Cancel order ${o.id}?`) && save({ status: "cancelled" }, "Order cancelled.")}>Cancel order</button>
            ) : (
              <button disabled={busy} className="text-brand-700 hover:underline" onClick={() => save({ status: "new" }, "Order reopened.")}>Undo cancel</button>
            )}
          </div>
        </section>

        <section className="space-y-2 rounded-xl bg-white p-3">
          <label className="block text-sm"><span className="mb-1 block font-semibold">Courier / tracking</span>
            <input className="input" value={courier} onChange={(e) => setCourier(e.target.value)} placeholder="e.g. TCS — 1234567890" /></label>
          <label className="block text-sm"><span className="mb-1 block font-semibold">Internal note (admin only)</span>
            <textarea className="input" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Customer asked for delivery after 5 pm" /></label>
          <button disabled={busy || (courier === (o.courier ?? "") && note === (o.adminNote ?? ""))} className="btn-outline w-full py-2"
            onClick={() => save({ courier, adminNote: note }, "Saved.")}>Save</button>
        </section>
        {busy && <p className="text-sm text-stone-500">Saving...</p>}
        {msg && <p className={`text-sm ${msg.ok ? "text-green-700" : "text-red-600"}`}>{msg.text}</p>}
      </aside>
    </div>
  );
}
