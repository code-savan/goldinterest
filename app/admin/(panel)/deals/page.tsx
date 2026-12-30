import { DealsManager } from "@/components/admin/deals-manager";
import { getSiteContent } from "@/lib/site-content";
import { getProducts } from "@/lib/store";

export default async function AdminDealsPage({ searchParams }: { searchParams: Promise<{ add?: string }> }) {
  const [{ add }, products, { deal }] = await Promise.all([searchParams, getProducts(), getSiteContent()]);
  return <DealsManager initial={deal} products={products} add={typeof add === "string" ? add : undefined} />;
}
