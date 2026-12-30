import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { inArray, sql } from "drizzle-orm";
import { products } from "@/db/schema";
import { requireDb } from "@/lib/store";

/**
 * POST /api/admin/products/bulk — one action on many products.
 * { ids, action: "discount", percent } | { ids, action: "end-sale" | "show" | "hide" }
 * A discount always starts from the normal price, so running it twice never stacks.
 */
export async function POST(req: Request) {
  try {
    const db = requireDb();
    const { ids, action, percent } = (await req.json()) as { ids?: string[]; action?: string; percent?: number };
    if (!Array.isArray(ids) || ids.length === 0) return NextResponse.json({ error: "Pick at least one product." }, { status: 400 });
    const updatedAt = new Date();
    const normal = sql`GREATEST(COALESCE(${products.oldPrice}, ${products.price}), ${products.price})`;
    const set = (() => {
      switch (action) {
        case "discount": {
          const pct = Number(percent);
          if (!Number.isFinite(pct) || pct < 1 || pct > 90) return null;
          return { oldPrice: sql`${normal}`, price: sql`ROUND((${normal} * ${1 - pct / 100}::float8)::numeric, 2)` };
        }
        case "end-sale":
          return { price: sql`${normal}`, oldPrice: null };
        case "show":
          return { active: true };
        case "hide":
          return { active: false };
      }
    })();
    if (set === null) return NextResponse.json({ error: "Choose a discount from 1% to 90%." }, { status: 400 });
    if (!set) return NextResponse.json({ error: "Unknown action." }, { status: 400 });
    const rows = await db
      .update(products)
      .set({ ...set, updatedAt })
      .where(inArray(products.id, ids))
      .returning();
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true, products: rows });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
