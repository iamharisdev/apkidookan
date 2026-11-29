// Sirf server par. Repo ki files padhna/likhna — koi database nahi.
// - "main" branch: website ka data (products, approved reviews). Commit → Vercel redeploy.
// - "data" branch: private/andar ka data (pending reviews). Is branch par Vercel deploy NAHI karta (vercel.json).
// Local dev (GITHUB_TOKEN nahi): main → project folder, data → .data/ folder.
import { promises as fs } from "fs";
import path from "path";

export type Branch = "main" | "data";
export type RepoFile = { text: string | null; sha: string };

export class ConflictError extends Error {}

function gh() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    if (process.env.NODE_ENV === "production") throw new Error("GITHUB_TOKEN is not set — it is required to save in production.");
    return null;
  }
  const repo =
    process.env.GITHUB_REPO ||
    (process.env.VERCEL_GIT_REPO_OWNER && process.env.VERCEL_GIT_REPO_SLUG ? `${process.env.VERCEL_GIT_REPO_OWNER}/${process.env.VERCEL_GIT_REPO_SLUG}` : "");
  if (!repo) throw new Error("Set the GITHUB_REPO env var (e.g. username/apkidookan)");
  return {
    api: `https://api.github.com/repos/${repo}`,
    branches: {
      main: process.env.GITHUB_BRANCH || process.env.VERCEL_GIT_COMMIT_REF || "main",
      data: process.env.GITHUB_DATA_BRANCH || "data",
    } as Record<Branch, string>,
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
  };
}

export const storageMode = () => (gh() ? "github" : "local") as "github" | "local";

// Local files sirf dev mode mein (production GitHub use karta hai) — bundler poora project server mein na daale
const localPath = (file: string, branch: Branch) => path.join(/*turbopackIgnore: true*/ process.cwd(), branch === "data" ? ".data" : "", file);

export async function readRepoFile(file: string, branch: Branch): Promise<RepoFile> {
  const g = gh();
  if (!g) {
    try {
      return { text: await fs.readFile(localPath(file, branch), "utf8"), sha: "local" };
    } catch {
      return { text: null, sha: "" };
    }
  }
  const res = await fetch(`${g.api}/contents/${file}?ref=${encodeURIComponent(g.branches[branch])}`, { headers: g.headers, cache: "no-store" });
  if (res.status === 404) return { text: null, sha: "" }; // file (ya data branch) abhi nahi bani
  if (!res.ok) throw new Error(`Could not read ${file} from GitHub (${res.status}). Check GITHUB_TOKEN / GITHUB_REPO.`);
  const j = await res.json();
  return { text: Buffer.from(j.content, "base64").toString("utf8"), sha: j.sha };
}

/** Folder ki files ke naam (sirf naam) */
export async function listRepoDir(dir: string, branch: Branch): Promise<string[]> {
  const g = gh();
  if (!g) {
    try { return await fs.readdir(localPath(dir, branch)); } catch { return []; }
  }
  const res = await fetch(`${g.api}/contents/${dir}?ref=${encodeURIComponent(g.branches[branch])}`, { headers: g.headers, cache: "no-store" });
  if (res.status === 404) return [];
  if (!res.ok) throw new Error(`GitHub folder ${dir} not found (${res.status}).`);
  return ((await res.json()) as { name: string; type: string }[]).filter((x) => x.type === "file").map((x) => x.name);
}

async function ensureBranch(g: NonNullable<ReturnType<typeof gh>>, branch: Branch) {
  const name = g.branches[branch];
  const has = await fetch(`${g.api}/git/ref/heads/${encodeURIComponent(name)}`, { headers: g.headers, cache: "no-store" });
  if (has.ok) return;
  const base = await fetch(`${g.api}/git/ref/heads/${encodeURIComponent(g.branches.main)}`, { headers: g.headers, cache: "no-store" });
  if (!base.ok) throw new Error(`Main branch not found (${base.status}).`);
  const { object } = await base.json();
  const res = await fetch(`${g.api}/git/refs`, {
    method: "POST",
    headers: { ...g.headers, "Content-Type": "application/json" },
    body: JSON.stringify({ ref: `refs/heads/${name}`, sha: object.sha }),
  });
  if (!res.ok && res.status !== 422) throw new Error(`Could not create "${name}" branch (${res.status}).`);
}

/** sha = jo version padha tha ("" = nayi file). Beech mein kisi ne badal di ho to ConflictError. */
export async function writeRepoFile(file: string, branch: Branch, text: string, sha: string, message: string): Promise<string> {
  const g = gh();
  if (!g) {
    const p = localPath(file, branch);
    await fs.mkdir(path.dirname(p), { recursive: true });
    await fs.writeFile(p, text, "utf8");
    return "local";
  }
  if (branch === "data" && !sha) await ensureBranch(g, branch);
  const res = await fetch(`${g.api}/contents/${file}`, {
    method: "PUT",
    headers: { ...g.headers, "Content-Type": "application/json" },
    body: JSON.stringify({ message, content: Buffer.from(text, "utf8").toString("base64"), branch: g.branches[branch], ...(sha ? { sha } : {}) }),
    cache: "no-store",
  });
  if (res.status === 409 || res.status === 422) throw new ConflictError(`${file} changed in the meantime.`);
  if (!res.ok) throw new Error(`GitHub save fail (${res.status}): ${(await res.text()).slice(0, 200)}`);
  return (await res.json()).content.sha as string;
}

/** Padho → badlo → likho; agar beech mein kisi aur ne likh diya ho to dobara try. */
export async function updateRepoFile<T>(
  file: string,
  branch: Branch,
  parse: (text: string | null) => Promise<T> | T,
  change: (data: T) => T | Promise<T>,
  serialize: (data: T) => Promise<string> | string,
  message: string
) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const cur = await readRepoFile(file, branch);
    const next = await change(await parse(cur.text));
    try {
      await writeRepoFile(file, branch, await serialize(next), cur.sha, message);
      return next;
    } catch (e) {
      if (!(e instanceof ConflictError) || attempt === 3) throw e;
      await new Promise((r) => setTimeout(r, 300 * (attempt + 1)));
    }
  }
  throw new Error("Could not save, please try again.");
}
