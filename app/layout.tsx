import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/lib/cart";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Toast from "@/components/Toast";
import CartDrawer from "@/components/CartDrawer";
import FloatingButtons from "@/components/FloatingButtons";
import { store } from "@/lib/config";
import JsonLd from "@/components/JsonLd";
import { storeJsonLd } from "@/lib/seo";

// Font build ke waqt download ho kar site ke saath hi serve hota hai (Google ko live request nahi jati)
const font = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(store.url),
  title: { default: `${store.name} — Wood Furniture & Electrical Store in Lahore, Pakistan`, template: `%s | ${store.name}` },
  description: store.description,
  applicationName: store.name,
  openGraph: {
    type: "website",
    siteName: store.name,
    locale: "en_PK",
    title: `${store.name} — ${store.tagline}`,
    description: store.description,
  },
  twitter: { card: "summary_large_image", title: `${store.name} — ${store.tagline}`, description: store.description },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  // Google Search Console → "HTML tag" wala code Vercel env GOOGLE_SITE_VERIFICATION mein daalein
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
  other: { "geo.region": `PK-PB`, "geo.placename": store.address.city },
};

export const viewport: Viewport = { themeColor: "#a85a20" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-PK" className={font.variable} data-scroll-behavior="smooth">
      <body>
        <JsonLd data={storeJsonLd()} />
        <CartProvider>
          <Header />
          <main className="min-h-[60vh]">{children}</main>
          <Footer />
          <CartDrawer />
          <FloatingButtons />
          <Toast />
        </CartProvider>
      </body>
    </html>
  );
}
