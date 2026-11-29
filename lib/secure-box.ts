// Sirf server par. Public repo mein private data (orders, pending reviews) encrypt kar ke rakhna.
// Taala APP_SECRET se (na ho to ADMIN_PASSWORD) — jo bhi set ho, use badalne se pehle purana data save kar lein.
import { secretsFor } from "./admin-auth";

// Key APP_SECRET se (purana data ADMIN_PASSWORD wali key se bhi khul jata hai; agli save par naye taale mein)
async function key(purpose: string, secret: string) {
  const raw = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${purpose}:${secret}`));
  return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
}

export async function seal(purpose: string, value: unknown) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const [secret] = secretsFor();
  if (!secret) throw new Error("ADMIN_PASSWORD / APP_SECRET set nahi.");
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await key(purpose, secret), new TextEncoder().encode(JSON.stringify(value)));
  return JSON.stringify({ v: 1, note: "Encrypted — sirf admin parh sakta hai", iv: Buffer.from(iv).toString("base64"), data: Buffer.from(data).toString("base64") }) + "\n";
}

export async function open<T>(purpose: string, text: string | null, empty: T): Promise<T> {
  if (!text) return empty;
  const j = JSON.parse(text);
  for (const secret of secretsFor()) {
    try {
      const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: Buffer.from(j.iv, "base64") }, await key(purpose, secret), Buffer.from(j.data, "base64"));
      return JSON.parse(new TextDecoder().decode(plain));
    } catch { /* agli key try karo */ }
  }
  throw new Error("Data khul nahi raha — shayad APP_SECRET ya ADMIN_PASSWORD badla gaya hai. Purani value wapas lagayein.");
}
