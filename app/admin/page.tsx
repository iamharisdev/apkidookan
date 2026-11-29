import { loadCatalog } from "@/lib/catalog-store";
import AdminClient from "./AdminClient";
import { requireAdminPage } from "@/lib/admin-guard";

// Hamesha latest data (GitHub / file) se padho, build-time copy se nahi
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  await requireAdminPage("/admin");
  try {
    const { catalog, version, mode } = await loadCatalog();
    return <AdminClient initial={catalog} initialVersion={version} mode={mode} />;
  } catch (e) {
    return (
      <div className="container-x py-16">
        <h1 className="text-2xl font-bold">Admin setup is incomplete</h1>
        <p className="mt-3 text-red-600">{e instanceof Error ? e.message : String(e)}</p>
      </div>
    );
  }
}
