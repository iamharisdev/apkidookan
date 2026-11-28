"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, SESSION_SECONDS, adminPassword, createSessionToken, safeEqual, verifySessionToken } from "@/lib/admin-auth";
import { normalizeCatalog, saveCatalog } from "@/lib/catalog-store";
import type { Catalog } from "@/lib/products";

async function requireAdmin() {
  if (!(await verifySessionToken(cookies().get(ADMIN_COOKIE)?.value))) throw new Error("Login zaroori hai.");
}

export async function login(_prev: string | null, form: FormData): Promise<string | null> {
  const pw = adminPassword();
  if (!pw) return "ADMIN_PASSWORD env var set nahi hai.";
  const given = String(form.get("password") ?? "");
  if (!safeEqual(given, pw)) {
    await new Promise((r) => setTimeout(r, 1000)); // brute-force ko dheema karo
    return "Galat password.";
  }
  cookies().set(ADMIN_COOKIE, await createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
  redirect("/admin");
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
