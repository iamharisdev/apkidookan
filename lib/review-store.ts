// Sirf server par. Review links, pending reviews (encrypted), approve/reject.
import { hmac, safeEqual, secretsFor } from "./admin-auth";
import { open, seal } from "./secure-box";
import { readRepoFile, updateRepoFile } from "./repo-files";
import type { Review } from "./reviews";

const APPROVED_FILE = "lib/reviews.json"; // main branch — site par dikhte hain
const PENDING_FILE = "reviews-pending.json"; // data branch — encrypted, kisi ko nazar nahi aata
const LINK_DAYS = 30;

export type PendingReview = Review & { tokenId: string };
type Inbox = { pending: PendingReview[]; used: string[] };

// ---------- Review link (signed token, ek dafa use) ----------

type TokenData = { t: string; p: string; n: string; e: number };
const b64url = (s: string) => Buffer.from(s, "utf8").toString("base64url");
const randomId = () => Array.from(crypto.getRandomValues(new Uint8Array(9)), (b) => b.toString(16).padStart(2, "0")).join("");

export async function createReviewToken(productId: string, name: string) {
  const data: TokenData = { t: randomId(), p: productId, n: name.slice(0, 60), e: Math.floor(Date.now() / 1000) + LINK_DAYS * 86400 };
  const payload = b64url(JSON.stringify(data));
  const [secret] = secretsFor();
  if (!secret) throw new Error("ADMIN_PASSWORD / APP_SECRET set nahi.");
  return `${payload}.${(await hmac("review:" + secret, payload)).slice(0, 32)}`;
}

export async function verifyReviewToken(token: string): Promise<TokenData | null> {
  const [payload, sig] = (token || "").split(".");
  if (!payload || !sig || payload.length > 600) return null;
  let valid = false;
  for (const secret of secretsFor()) {
    if (safeEqual(sig, (await hmac("review:" + secret, payload)).slice(0, 32))) { valid = true; break; }
  }
  if (!valid) return null;
  try {
    const d = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as TokenData;
    return d.e > Date.now() / 1000 ? d : null;
  } catch {
    return null;
  }
}

// ---------- Encryption (repo public hai — pending reviews koi parh na sake) ----------

const encryptInbox = (inbox: Inbox) => seal("reviews-inbox", inbox);
const decryptInbox = (text: string | null) => open<Inbox>("reviews-inbox", text, { pending: [], used: [] });

const parseApproved = (text: string | null): Review[] => (text ? JSON.parse(text) : []);
const serializeApproved = (list: Review[]) => JSON.stringify(list, null, 2) + "\n";

// ---------- Customer ----------

export async function isTokenUsed(tokenId: string) {
  const inbox = await decryptInbox((await readRepoFile(PENDING_FILE, "data")).text);
  return inbox.used.includes(tokenId);
}

export async function addPendingReview(r: PendingReview) {
  await updateRepoFile(PENDING_FILE, "data", decryptInbox, (inbox) => {
    if (inbox.used.includes(r.tokenId)) throw new Error("Ye link pehle hi istemal ho chuka hai.");
    return { pending: [...inbox.pending, r], used: [...inbox.used, r.tokenId] };
  }, encryptInbox, "Naya review (pending)");
}

// ---------- Admin ----------

export async function loadAdminReviews() {
  const [inboxFile, approvedFile] = await Promise.all([readRepoFile(PENDING_FILE, "data"), readRepoFile(APPROVED_FILE, "main")]);
  return { pending: (await decryptInbox(inboxFile.text)).pending, approved: parseApproved(approvedFile.text) };
}

export async function approveReview(id: string) {
  const { pending } = await loadAdminReviews();
  const r = pending.find((x) => x.id === id);
  if (!r) throw new Error("Review nahi mila (shayad pehle hi approve ho chuka).");
  const { tokenId: _t, ...pub } = r;
  await updateRepoFile(APPROVED_FILE, "main", parseApproved,
    (list) => (list.some((x) => x.id === id) ? list : [...list, pub]), serializeApproved, `Review approve: ${r.name}`);
  await removePending(id, "Review approved");
}

export async function removePending(id: string, message = "Review reject") {
  await updateRepoFile(PENDING_FILE, "data", decryptInbox, (inbox) => ({ ...inbox, pending: inbox.pending.filter((x) => x.id !== id) }), encryptInbox, message);
}

export async function deleteApproved(id: string) {
  await updateRepoFile(APPROVED_FILE, "main", parseApproved, (list) => list.filter((x) => x.id !== id), serializeApproved, "Review hataya");
}

export { randomId };
