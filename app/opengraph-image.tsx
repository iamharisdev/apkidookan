import { ogCard, ogSize } from "@/lib/og";
import { store } from "@/lib/config";

export const alt = `${store.name} — ${store.tagline}`;
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogCard({ title: "Wood & Electrical products for your home", subtitle: store.tagline });
}
