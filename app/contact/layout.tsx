import type { Metadata } from "next";
import { store } from "@/lib/config";

export const metadata: Metadata = {
  title: "Contact — email, address",
  description: `${store.name} se rabta: ${store.phone ? `WhatsApp / phone ${store.phone}, ` : ""}email ${store.email}. ${store.address.street}, ${store.address.city}.`,
  alternates: { canonical: "/contact" },
  openGraph: { images: ["/opengraph-image"], url: "/contact" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
