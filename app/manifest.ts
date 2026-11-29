import type { MetadataRoute } from "next";
import { store } from "@/lib/config";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${store.name} — Online Store`,
    short_name: store.name,
    description: store.description,
    start_url: "/",
    display: "standalone",
    background_color: "#fdf6ee",
    theme_color: "#a85a20",
    lang: "en-PK",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/icon.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
