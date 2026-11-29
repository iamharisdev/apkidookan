// Sirf server par. Ek hi IP se bar bar koshish (password guess, order spam) ko rokna.
// Memory mein — har Vercel instance ka apna hisaab (database nahi). Mazboot hadd ke liye Vercel Firewall rule bhi lagayein (README).
import { headers } from "next/headers";

type Hit = { count: number; reset: number };
const buckets = new Map<string, Hit>();

export async function clientIp() {
  const h = await headers();
  return (h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",")[0] || "unknown").trim();
}

/** true = ijazat hai. `limit` koshishein har `windowSec` second mein. */
export async function rateLimit(name: string, limit: number, windowSec: number, ipOverride?: string) {
  const ip = ipOverride ?? (await clientIp());
  const now = Date.now();
  const key = `${name}:${ip}`;
  const hit = buckets.get(key);
  if (!hit || hit.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowSec * 1000 });
  } else {
    hit.count++;
    if (hit.count > limit) return false;
  }
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k); // purane hata do
  }
  return true;
}

export async function resetLimit(name: string) {
  buckets.delete(`${name}:${await clientIp()}`);
}
