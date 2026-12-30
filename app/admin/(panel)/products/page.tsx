import { requireDb, getStoredMerch } from "@/lib/store";
import { ProductsManager, type Row } from "@/components/admin/products-manager";
import { products } from "@/db/schema";
import { draftProducts } from "@/lib/launch";
import type { Product } from "@/lib/products";

export default async function AdminProductsPage() {
  let initial: Row[] = [];
  let prepared: Product[] = [];
  try {
    const db = requireDb();
    const [rows, merch] = await Promise.all([db.select().from(products).orderBy(products.createdAt), getStoredMerch()]);
    initial = rows.map((r) => ({ ...r, collections: merch.get(r.id)?.collections ?? [], garment: merch.get(r.id)?.garment ?? null }));
    const ids = new Set(rows.map((r) => r.id));
    prepared = draftProducts().filter((d) => !ids.has(d.id));
  } catch {}

  return <ProductsManager initial={initial} prepared={prepared} />;
}
