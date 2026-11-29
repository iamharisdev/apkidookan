import { loadAdminReviews } from "@/lib/review-store";
import { storageMode } from "@/lib/repo-files";
import { loadCatalog } from "@/lib/catalog-store";
import ReviewsAdmin from "./ReviewsAdmin";
import { requireAdminPage } from "@/lib/admin-guard";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  await requireAdminPage("/admin/reviews");
  try {
    const [{ pending, approved }, { catalog }] = await Promise.all([loadAdminReviews(), loadCatalog()]);
    const products = catalog.products.map((p) => ({ id: p.id, name: p.name, icon: p.icon }));
    return <ReviewsAdmin pending={pending} approved={approved} products={products} mode={storageMode()} />;
  } catch (e) {
    return (
      <div className="container-x py-16">
        <h1 className="text-2xl font-bold">Could not load reviews</h1>
        <p className="mt-3 text-red-600">{e instanceof Error ? e.message : String(e)}</p>
      </div>
    );
  }
}
