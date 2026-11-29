"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, SESSION_SECONDS, adminPassword, appSecret, createSessionToken, hmac, safeEqual, verifySessionToken } from "@/lib/admin-auth";
import { rateLimit, resetLimit } from "@/lib/rate-limit";
import { normalizeCatalog, saveCatalog } from "@/lib/catalog-store";
import type { Catalog } from "@/lib/products";
import { updateOrder } from "@/lib/order-store";
import type { OrderStatus } from "@/lib/orders";
import { approveReview, createReviewToken, deleteApproved, removePending } from "@/lib/review-store";

async function requireAdmin() {
  if (!(await verifySessionToken(cookies().get(ADMIN_COOKIE)?.value))) throw new Error("Login zaroori hai.");
}

export async function login(_prev: string | null, form: FormData): Promise<string | null> {
  const pw = adminPassword();
  if (!pw) return "ADMIN_PASSWORD env var set nahi hai.";
  // Ek IP se 15 minute mein 5 ghalat koshishein, sab IPs mila kar 50 (password guess karne walon ke liye)
  if (!rateLimit("login", 5, 15 * 60) || !rateLimit("login-all", 50, 15 * 60, "*")) {
    return "Bohat zyada koshishein. 15 minute baad dobara try karein.";
  }
  const given = String(form.get("password") ?? "").slice(0, 200);
  // Dono ka HMAC milao — lambai ya waqt se password ka andaza na lage
  const k = "login-cmp:" + appSecret();
  if (!safeEqual(await hmac(k, given), await hmac(k, pw))) {
    await new Promise((r) => setTimeout(r, 1000)); // brute-force ko dheema karo
    return "Galat password.";
  }
  resetLimit("login");
  cookies().set(ADMIN_COOKIE, await createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
  const next = String(form.get("next") ?? "");
  // sirf apne admin pages par wapas — bahar ke link par nahi
  redirect(next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin");
}

export async function logout() {
  cookies().delete(ADMIN_COOKIE);
  redirect("/admin/login");
}

export type SaveResult = { ok: true; version: string; mode: "github" | "local" } | { ok: false; error: string };

export async function publishCatalog(catalog: Catalog, version: string): Promise<SaveResult> {
  try {
    await requireAdmin();
    const clean = normalizeCatalog(catalog);
    const newVersion = await saveCatalog(clean, version, `Admin: catalog update (${clean.products.length} products)`);
    return { ok: true, version: newVersion, mode: newVersion === "local" ? "local" : "github" };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Save fail ho gaya." };
  }
}

// ---------------- Reviews ----------------

type Result = { ok: true } | { ok: false; error: string };
const fail = (e: unknown): Result => ({ ok: false, error: e instanceof Error ? e.message : "Kuch ghalat ho gaya." });

export async function createReviewLink(productId: string, customerName: string): Promise<{ ok: true; path: string } | { ok: false; error: string }> {
  try {
    await requireAdmin();
    const token = await createReviewToken(String(productId || ""), String(customerName || "").trim());
    return { ok: true, path: `/review/${token}` };
  } catch (e) {
    return fail(e) as { ok: false; error: string };
  }
}

export async function approveReviewAction(id: string): Promise<Result> {
  try { await requireAdmin(); await approveReview(id); return { ok: true }; } catch (e) { return fail(e); }
}
export async function rejectReviewAction(id: string): Promise<Result> {
  try { await requireAdmin(); await removePending(id); return { ok: true }; } catch (e) { return fail(e); }
}
export async function deleteReviewAction(id: string): Promise<Result> {
  try { await requireAdmin(); await deleteApproved(id); return { ok: true }; } catch (e) { return fail(e); }
}

// ---------------- Orders ----------------

const STATUSES: OrderStatus[] = ["new", "confirmed", "dispatched", "delivered", "cancelled"];

export async function updateOrderAction(id: string, patch: { status?: string; courier?: string; adminNote?: string; paid?: boolean }): Promise<Result> {
  try {
    await requireAdmin();
    const status = patch.status && STATUSES.includes(patch.status as OrderStatus) ? (patch.status as OrderStatus) : undefined;
    await updateOrder(String(id), {
      status,
      courier: typeof patch.courier === "string" ? patch.courier.trim() : undefined,
      adminNote: typeof patch.adminNote === "string" ? patch.adminNote.trim() : undefined,
      paid: typeof patch.paid === "boolean" ? patch.paid : undefined,
    });
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}
