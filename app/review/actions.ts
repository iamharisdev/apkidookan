"use server";
import { addPendingReview, randomId, verifyReviewToken } from "@/lib/review-store";
import { rateLimit } from "@/lib/rate-limit";

export type SubmitState = { ok: boolean; error?: string } | null;

const clean = (v: FormDataEntryValue | null, max: number) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);

export async function submitReview(_prev: SubmitState, form: FormData): Promise<SubmitState> {
  if (!(await rateLimit("review", 10, 10 * 60))) return { ok: false, error: "Too many attempts — please try again later." };
  const data = await verifyReviewToken(String(form.get("token") ?? ""));
  if (!data) return { ok: false, error: "This link is invalid or has expired." };

  if (form.get("website")) return { ok: true }; // bots ke liye chhupa field (honeypot)

  const name = clean(form.get("name"), 60);
  const city = clean(form.get("city"), 40);
  const text = String(form.get("text") ?? "").trim().slice(0, 1000);
  const rating = Math.round(Number(form.get("rating")));

  if (!name) return { ok: false, error: "Please enter your name." };
  if (!(rating >= 1 && rating <= 5)) return { ok: false, error: "Please choose a star rating." };
  if (text.length < 5) return { ok: false, error: "Please write a short review (at least 5 characters)." };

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
    return { ok: false, error: e instanceof Error ? e.message : "Could not save your review, please try again." };
  }
}
