import { requireDb, getStoredMerch, storedCollections } from "@/lib/store";
import { ProductsManager, type Row } from "@/components/admin/products-manager";
import { products } from "@/db/schema";
import { OWNER_COLLECTIONS } from "@/lib/collection-status";
import { draftProducts } from "@/lib/launch";
import type { Product } from "@/lib/products";

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<{ in?: string; new?: string }> }) {
  const q = await searchParams;
  const known = (s?: string) => ((OWNER_COLLECTIONS as readonly string[]).includes(s ?? "") ? s : undefined);
  let initial: Row[] = [];
  let prepared: Product[] = [];
  try {
    const db = requireDb();
    const [rows, merch] = await Promise.all([db.select().from(products).orderBy(products.createdAt), getStoredMerch()]);
    initial = rows.map((r) => ({ ...r, collections: storedCollections(r.id, merch), garment: merch.get(r.id)?.garment ?? null }));
    const ids = new Set(rows.map((r) => r.id));
    prepared = draftProducts().filter((d) => !ids.has(d.id));
  } catch {}

  return <ProductsManager initial={initial} prepared={prepared} within={known(q.in)} startNew={known(q.new)} key={`${q.in}-${q.new}`} />;
}
