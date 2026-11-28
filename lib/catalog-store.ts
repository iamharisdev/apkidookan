// Sirf server par chalta hai (server actions / admin page) — client component mein import na karein.
import { ConflictError, readRepoFile, storageMode, writeRepoFile } from "./repo-files";
import { slugify, type Catalog, type Product } from "./products";

// Catalog lib/products.json mein rehta hai (main branch).
// Production: GitHub commit → Vercel redeploy. Local dev: seedha file.

const FILE = "lib/products.json";

export type Loaded = { catalog: Catalog; version: string; mode: "github" | "local" };

export async function loadCatalog(): Promise<Loaded> {
  const f = await readRepoFile(FILE, "main");
  if (f.text === null) throw new Error(`${FILE} nahi mili.`);
  return { catalog: JSON.parse(f.text), version: f.sha, mode: storageMode() };
}

export async function saveCatalog(catalog: Catalog, version: string, message: string) {
  try {
    return await writeRepoFile(FILE, "main", JSON.stringify(catalog, null, 2) + "\n", version, message);
  } catch (e) {
    if (e instanceof ConflictError) throw new Error("Catalog kisi aur jagah se badal chuka hai. Page reload karke dobara try karein.");
    throw e;
  }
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
    if (raw?.banner) p.banner = true;
    const bannerText = str(raw?.bannerText, 200);
    if (bannerText) p.bannerText = bannerText;
    return p;
  });

  return { categories, products };
}
