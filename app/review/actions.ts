"use server";
import { addPendingReview, randomId, verifyReviewToken } from "@/lib/review-store";
import { rateLimit } from "@/lib/rate-limit";

export type SubmitState = { ok: boolean; error?: string } | null;

const clean = (v: FormDataEntryValue | null, max: number) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);

export async function submitReview(_prev: SubmitState, form: FormData): Promise<SubmitState> {
  if (!rateLimit("review", 10, 10 * 60)) return { ok: false, error: "Bohat zyada koshishein — thodi der baad try karein." };
  const data = await verifyReviewToken(String(form.get("token") ?? ""));
  if (!data) return { ok: false, error: "Ye link sahi nahi ya expire ho chuka hai." };

  if (form.get("website")) return { ok: true }; // bots ke liye chhupa field (honeypot)

  const name = clean(form.get("name"), 60);
  const city = clean(form.get("city"), 40);
  const text = String(form.get("text") ?? "").trim().slice(0, 1000);
  const rating = Math.round(Number(form.get("rating")));

  if (!name) return { ok: false, error: "Apna naam likhein." };
  if (!(rating >= 1 && rating <= 5)) return { ok: false, error: "Stars de kar rating chunein." };
  if (text.length < 5) return { ok: false, error: "Thoda sa review likhein (kam az kam 5 huroof)." };

  try {
    await addPendingReview({
      id: randomId(),
      tokenId: data.t,
      productId: data.p,
      name,
      ...(city ? { city } : {}),
      rating,
      text,
      date: new Date().toISOString(),
    });
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Review save nahi ho saka, dobara try karein." };
  }
}
