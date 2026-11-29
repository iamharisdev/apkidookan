// Sirf server par. Har admin page khud bhi login check kare — proxy (middleware) ke ilawa doosra taala.
// Agar kabhi proxy bypass ho jaye (Next.js mein aisi kamzori pehle aa chuki hai), tab bhi data na khule.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, verifySessionToken } from "./admin-auth";

export async function isAdmin() {
  return verifySessionToken((await cookies()).get(ADMIN_COOKIE)?.value);
}

export async function requireAdminPage(next: string) {
  if (!(await isAdmin())) redirect(`/admin/login?next=${encodeURIComponent(next)}`);
}
