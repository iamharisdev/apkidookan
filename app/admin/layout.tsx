import type { Metadata } from "next";
import AdminNav from "./AdminNav";
import { adminPassword, appSecret } from "@/lib/admin-auth";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AdminNav warnings={securityWarnings()} />
      {children}
    </>
  );
}

// Sirf server par — asli value browser ko kabhi nahi jati, sirf chetawni
function securityWarnings() {
  const w: string[] = [];
  const pw = adminPassword();
  if (pw && (pw.length < 12 || /^(admin|password|12345)/i.test(pw)))
    w.push("ADMIN_PASSWORD kamzor hai — kam az kam 12 huroof ka, letters + numbers + symbols wala lagayein (Vercel env).");
  if (process.env.NODE_ENV === "production" && appSecret().length < 32)
    w.push("APP_SECRET set nahi (ya chhota hai) — Vercel env mein 32+ huroof ka random secret daalein (README → Security).");
  return w;
}
