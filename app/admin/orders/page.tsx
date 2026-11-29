import { listOrderMonths, loadOrders } from "@/lib/order-store";
import { mailConfigured } from "@/lib/mailer";
import OrdersAdmin from "./OrdersAdmin";
import { requireAdminPage } from "@/lib/admin-guard";

export const dynamic = "force-dynamic";

const thisMonth = () => new Date().toISOString().slice(0, 7);

export default async function AdminOrdersPage({ searchParams: sp }: { searchParams: Promise<{ month?: string; id?: string }> }) {
  const searchParams = await sp;
  await requireAdminPage("/admin/orders" + (searchParams.id ? `?id=${searchParams.id}` : ""));
  try {
    const months = await listOrderMonths();
    // Email link (?id=AD-261128-XXXX) se seedha us order ka mahina khole
    const fromId = /^AD-(\d{2})(\d{2})/.exec(searchParams.id ?? "");
    const month = searchParams.month || (fromId ? `20${fromId[1]}-${fromId[2]}` : thisMonth());
    if (!months.includes(month)) months.unshift(month);
    const orders = await loadOrders(month);
    return <OrdersAdmin orders={orders} month={month} months={[...new Set(months)].sort().reverse()} openId={searchParams.id} mailReady={mailConfigured()} />;
  } catch (e) {
    return (
      <div className="container-x py-16">
        <h1 className="text-2xl font-bold">Could not load orders</h1>
        <p className="mt-3 text-red-600">{e instanceof Error ? e.message : String(e)}</p>
      </div>
    );
  }
}
