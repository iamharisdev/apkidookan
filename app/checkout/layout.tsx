import type { Metadata } from "next";

// Private page — Google mein nahi aana chahiye
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
