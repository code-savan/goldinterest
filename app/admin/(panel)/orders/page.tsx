import { listOrders } from "@/lib/store";
import { OrdersManager } from "@/components/admin/orders-manager";

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const [initial, { view }] = await Promise.all([listOrders(200), searchParams]);
  return <OrdersManager initial={initial} start={view} />;
}
