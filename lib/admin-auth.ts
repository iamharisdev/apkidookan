// Admin session: cookie = "<expiry>.<HMAC(ADMIN_PASSWORD, expiry)>"
// Koi database nahi — password badlo to purane sab session khud khatam.
// Edge (middleware) aur Node (server actions) dono mein chalta hai (Web Crypto).

// Production mein "__Host-" — browser sirf isi domain + HTTPS par rakhta hai, subdomain se badli nahi ja sakti
export const ADMIN_COOKIE = process.env.NODE_ENV === "production" ? "__Host-dukaan_admin" : "dukaan_admin";
export const SESSION_SECONDS = 60 * 60 * 24 * 7; // 7 din

const enc = new TextEncoder();

export async function hmac(secret: string, msg: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(msg));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}

export function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export const adminPassword = () => process.env.ADMIN_PASSWORD || "";

/**
 * APP_SECRET: lamba random secret (sirf Vercel mein). Public cheezon (review links, encrypted data) par
 * dastkhat / taala isi se — taake koi offline baith kar ADMIN_PASSWORD guess na kar sake.
 * Pehli value naye kaam ke liye; doosri (purana tareeqa = password) sirf purana data / links kholne ke liye.
 */
export const appSecret = () => process.env.APP_SECRET || "";
export const secretsFor = () => {
  const s = appSecret(), pw = adminPassword();
  return s ? [s, pw].filter(Boolean) : [pw].filter(Boolean);
};

// Session: secret + password dono — password badlo to sab session khatam
const sessionKey = () => `session:${appSecret()}:${adminPassword()}`;

export async function createSessionToken() {
  const exp = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS);
  return `${exp}.${await hmac(sessionKey(), exp)}`;
}

export async function verifySessionToken(token: string | undefined) {
  if (!adminPassword() || !token) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || Number(exp) < Date.now() / 1000) return false;
  return safeEqual(sig, await hmac(sessionKey(), exp));
}
