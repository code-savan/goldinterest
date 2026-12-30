import { requireDb } from "@/lib/store";
import { getSiteContent } from "@/lib/site-content";
import { PromosManager } from "@/components/admin/promos-manager";
import { promos } from "@/db/schema";

export default async function AdminDiscountsPage() {
  let initial: (typeof promos.$inferSelect)[] = [];
  const { offer } = await getSiteContent();
  try {
    const db = requireDb();
    initial = await db.select().from(promos).orderBy(promos.createdAt);
  } catch {}
  return <PromosManager initial={initial} offer={offer} />;
}
