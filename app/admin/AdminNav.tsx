"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "./actions";

const tabs = [
  { href: "/admin/orders", label: "🧾 Orders" },
  { href: "/admin", label: "📦 Products" },
  { href: "/admin/reviews", label: "⭐ Reviews" },
];

export default function AdminNav({ warnings = [] }: { warnings?: string[] }) {
  const path = usePathname();
  if (path.startsWith("/admin/login")) return null;
  return (
    <>
    {warnings.length > 0 && (
      <div className="border-b border-red-200 bg-red-50 py-2 text-sm text-red-800">
        <div className="container-x space-y-0.5">{warnings.map((w) => <p key={w}>🔐 {w}</p>)}</div>
      </div>
    )}
    <div className="border-b bg-white">
      <div className="container-x flex items-center gap-1 overflow-x-auto py-2">
        <span className="mr-3 whitespace-nowrap text-xs font-bold uppercase tracking-widest text-stone-400">Admin</span>
        {tabs.map((t) => {
          const on = t.href === "/admin" ? path === "/admin" : path.startsWith(t.href);
          return (
            <Link key={t.href} href={t.href}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold transition ${on ? "bg-brand-600 text-white" : "text-stone-600 hover:bg-brand-50"}`}>{t.label}</Link>
          );
        })}
        <form action={logout} className="ml-auto"><button className="whitespace-nowrap rounded-lg px-3 py-1.5 text-sm text-stone-500 hover:bg-stone-100">Logout</button></form>
      </div>
    </div>
    </>
  );
}
