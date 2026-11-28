// Sirf server par. Public repo mein private data (orders, pending reviews) encrypt kar ke rakhna.
// Key ADMIN_PASSWORD se banti hai — password badla to purana data khul nahi sakega.
import { adminPassword } from "./admin-auth";

async function key(purpose: string) {
  const raw = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${purpose}:${adminPassword()}`));
  return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
}

export async function seal(purpose: string, value: unknown) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await key(purpose), new TextEncoder().encode(JSON.stringify(value)));
  return JSON.stringify({ v: 1, note: "Encrypted — sirf admin parh sakta hai", iv: Buffer.from(iv).toString("base64"), data: Buffer.from(data).toString("base64") }) + "\n";
}

export async function open<T>(purpose: string, text: string | null, empty: T): Promise<T> {
  if (!text) return empty;
  const j = JSON.parse(text);
  try {
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: Buffer.from(j.iv, "base64") }, await key(purpose), Buffer.from(j.data, "base64"));
    return JSON.parse(new TextDecoder().decode(plain));
  } catch {
    throw new Error("Data khul nahi raha — shayad ADMIN_PASSWORD badla gaya hai. Purana password wapas lagayein.");
  }
}
