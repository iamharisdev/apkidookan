import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/lib/cart";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Toast from "@/components/Toast";
import CartDrawer from "@/components/CartDrawer";
import FloatingButtons from "@/components/FloatingButtons";
import { store } from "@/lib/config";

// Font build ke waqt download ho kar site ke saath hi serve hota hai (Google ko live request nahi jati)
const font = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  title: { default: `${store.name} — Online Store`, template: `%s | ${store.name}` },
  description: store.tagline,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={font.variable}>
      <body>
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
