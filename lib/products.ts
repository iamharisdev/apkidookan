// Data lib/products.json mein hai — use /admin panel se edit karein.
import data from "./products.json";

export type Category = string;

export type CategoryInfo = { id: Category; name: string; icon: string };

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: Category;
  price: number; // selling price (discount ke baad)
  oldPrice?: number; // original price — ho to "discount" dikhta hai
  rating: number;
  reviews: number;
  stock: number;
  featured?: boolean;
  banner?: boolean; // home page ke top banner/slider mein dikhe
  bannerText?: string; // banner ki chhoti detail (khali ho to description)
  description: string;
  specs: Record<string, string>;
  hue: number; // placeholder image color
  icon: string;
};

export type Catalog = { categories: CategoryInfo[]; products: Product[] };

const catalog = data as unknown as Catalog;

export const categories: CategoryInfo[] = catalog.categories;
export const products: Product[] = catalog.products;

export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const getCategory = (id: string) => categories.find((c) => c.id === id);
