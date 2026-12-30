import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { productMerch, products } from "@/db/schema";
import { draftProducts } from "@/lib/launch";
import { ensureMerchTable } from "@/lib/product-input";
import { requireDb } from "@/lib/store";

/** Ready-made pieces (artwork, photos, sizes and text done) that are not in the shop yet. */
async function waiting() {
  const taken = await requireDb().select({ id: products.id, slug: products.slug }).from(products);
  const ids = new Set(taken.map((t) => t.id));
  const slugs = new Set(taken.map((t) => t.slug));
  return draftProducts().filter((d) => !ids.has(d.id) && !slugs.has(d.slug));
}

export async function GET() {
  try {
    return NextResponse.json({ pieces: await waiting() });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 503 });
  }
}

/** POST { ids, show } — adds the chosen pieces, hidden unless `show` is true. */
export async function POST(req: Request) {
  try {
    const db = requireDb();
    const { ids, show } = (await req.json()) as { ids?: string[]; show?: boolean };
    const picked = (await waiting()).filter((p) => ids?.includes(p.id));
    if (!picked.length) return NextResponse.json({ error: "Pick at least one piece." }, { status: 400 });
    await ensureMerchTable();
    // One transaction, so a failure leaves nothing half added.
    await db.batch([
      db.insert(products).values(
        picked.map((p) => ({
          id: p.id, slug: p.slug, name: p.name, category: p.category, price: p.price, oldPrice: null,
          rating: 0, reviews: 0, colors: p.colors, sizes: p.sizes?.length ? p.sizes : null,
          description: p.description, details: p.details, images: p.images, badge: null,
          active: show === true, createdAt: p.createdAt ? new Date(p.createdAt) : new Date(),
        }))
      ),
      db.insert(productMerch).values(picked.map((p) => ({ productId: p.id, collections: p.collections ?? [], garment: p.garment ?? null }))).onConflictDoNothing(),
    ]);
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true, added: picked.map((p) => p.id) });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
