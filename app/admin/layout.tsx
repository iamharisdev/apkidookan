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
    w.push("ADMIN_PASSWORD is weak — use at least 12 characters with letters, numbers and symbols (Vercel env).");
  if (process.env.NODE_ENV === "production" && appSecret().length < 32)
    w.push("APP_SECRET is missing (or too short) — add a random secret of 32+ characters in Vercel env (README → Security).");
  return w;
}
