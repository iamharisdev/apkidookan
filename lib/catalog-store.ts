// Sirf server par chalta hai (server actions / admin page) — client component mein import na karein.
import { promises as fs } from "fs";
import path from "path";
import { slugify, type Catalog, type Product } from "./products";

// Catalog lib/products.json mein rehta hai.
// - Production (Vercel): GitHub repo mein commit hota hai → Vercel khud redeploy karta hai.
// - Local dev (GITHUB_TOKEN nahi): seedha file mein likh deta hai.

const FILE = "lib/products.json";

function github() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return null;
  const repo =
    process.env.GITHUB_REPO ||
    (process.env.VERCEL_GIT_REPO_OWNER && process.env.VERCEL_GIT_REPO_SLUG
      ? `${process.env.VERCEL_GIT_REPO_OWNER}/${process.env.VERCEL_GIT_REPO_SLUG}`
      : "");
  if (!repo) throw new Error("GITHUB_REPO env var set karein (jaise: username/dukaan)");
  const branch = process.env.GITHUB_BRANCH || process.env.VERCEL_GIT_COMMIT_REF || "main";
  const url = `https://api.github.com/repos/${repo}/contents/${FILE}`;
  const headers = { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" };
  return { url, branch, headers };
}

export type Loaded = { catalog: Catalog; version: string; mode: "github" | "local" };

export async function loadCatalog(): Promise<Loaded> {
  const gh = github();
  if (gh) {
    const res = await fetch(`${gh.url}?ref=${encodeURIComponent(gh.branch)}`, { headers: gh.headers, cache: "no-store" });
    if (!res.ok) throw new Error(`GitHub se file nahi mili (${res.status}). GITHUB_TOKEN / GITHUB_REPO / GITHUB_BRANCH check karein.`);
    const j = await res.json();
    const text = Buffer.from(j.content, "base64").toString("utf8");
    return { catalog: JSON.parse(text), version: j.sha, mode: "github" };
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("GITHUB_TOKEN set nahi hai — production mein save karne ke liye zaroori hai.");
  }
  const text = await fs.readFile(path.join(process.cwd(), FILE), "utf8");
  return { catalog: JSON.parse(text), version: "local", mode: "local" };
}

export async function saveCatalog(catalog: Catalog, version: string, message: string) {
  const text = JSON.stringify(catalog, null, 2) + "\n";
  const gh = github();
  if (!gh) {
    if (process.env.NODE_ENV === "production") throw new Error("GITHUB_TOKEN set nahi hai.");
    await fs.writeFile(path.join(process.cwd(), FILE), text, "utf8");
    return "local";
  }
  const res = await fetch(gh.url, {
    method: "PUT",
    headers: { ...gh.headers, "Content-Type": "application/json" },
    body: JSON.stringify({ message, content: Buffer.from(text, "utf8").toString("base64"), sha: version, branch: gh.branch }),
    cache: "no-store",
  });
  if (res.status === 409 || res.status === 422) {
    throw new Error("Catalog kisi aur jagah se badal chuka hai. Page reload karke dobara try karein.");
  }
  if (!res.ok) throw new Error(`GitHub save fail (${res.status}): ${(await res.text()).slice(0, 200)}`);
  const j = await res.json();
  return j.content.sha as string;
}

// ---- Validation: browser se aaya data kabhi bharosa mat karo ----

const str = (v: unknown, max = 2000) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const int = (v: unknown, min = 0, max = 100_000_000) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min;
};

export function normalizeCatalog(input: unknown): Catalog {
  const c = input as Catalog;
  if (!c || !Array.isArray(c.categories) || !Array.isArray(c.products)) throw new Error("Galat data.");

  const categories = c.categories
    .map((x) => ({ id: slugify(str(x?.id, 50) || str(x?.name, 50)), name: str(x?.name, 80), icon: str(x?.icon, 8) || "📦" }))
    .filter((x) => x.id && x.name);
  const catIds = new Set(categories.map((x) => x.id));
  if (!categories.length) throw new Error("Kam az kam ek category honi chahiye.");

  const ids = new Set<string>();
  const slugs = new Set<string>();
  let nextId = Math.max(0, ...c.products.map((p) => Number(p?.id) || 0)) + 1;

  const products: Product[] = c.products.map((raw, i) => {
    const name = str(raw?.name, 150);
    if (!name) throw new Error(`Product #${i + 1} ka naam khali hai.`);
    let id = str(raw?.id, 20);
    if (!id || ids.has(id)) id = String(nextId++);
    ids.add(id);
    let slug = slugify(name) || `item-${id}`;
    if (slugs.has(slug)) slug = `${slug}-${id}`;
    slugs.add(slug);

    const price = int(raw?.price);
    const oldPrice = raw?.oldPrice ? int(raw.oldPrice) : 0;
    const specs: Record<string, string> = {};
    if (raw?.specs && typeof raw.specs === "object") {
      for (const [k, v] of Object.entries(raw.specs).slice(0, 30)) {
        const key = str(k, 60);
        if (key) specs[key] = str(v, 200);
      }
    }
    const p: Product = {
      id,
      slug,
      name,
      category: catIds.has(raw?.category) ? raw.category : categories[0].id,
      price,
      rating: Math.min(5, Math.max(0, Math.round(Number(raw?.rating) * 10) / 10 || 0)),
      reviews: int(raw?.reviews),
      stock: int(raw?.stock),
      description: str(raw?.description),
      specs,
      hue: int(raw?.hue, 0, 360),
      icon: str(raw?.icon, 8) || "📦",
    };
    if (oldPrice > price) p.oldPrice = oldPrice;
    if (raw?.featured) p.featured = true;
    return p;
  });

  return { categories, products };
}
