import { sql } from "drizzle-orm";
import { productMerch } from "@/db/schema";
import { COLLECTIONS, type CollectionSlug } from "@/lib/collections";
import { GARMENTS } from "@/lib/garments";
import { cents } from "@/lib/pricing";
import { categoryLabels } from "@/lib/products";
import { requireDb } from "@/lib/store";

/** Collections a product can be placed in by hand. The rest fill themselves. */
export const PLACEABLE: CollectionSlug[] = ["unisex", "anime", "gaming", "animals", "concept-art", "women", "getaway", "self-love", "off-duty"];

export class InputError extends Error {}

export function slugify(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 80) || `product-${Date.now()}`;
}

function amount(v: unknown, label: string): number {
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) throw new InputError(`${label} must be more than zero.`);
  if (n > 100000) throw new InputError(`${label} looks too high.`);
  return cents(n);
}

type Prices = { price?: number; oldPrice?: number | null };

/** Price being charged, plus the normal price when the piece is reduced. */
export function readPrices(b: Record<string, unknown>): Prices {
  const out: Prices = {};
  if (b.price != null) out.price = amount(b.price, "Price");
  if ("oldPrice" in b) out.oldPrice = b.oldPrice == null || b.oldPrice === "" ? null : amount(b.oldPrice, "Normal price");
  if (out.price != null && out.oldPrice != null && out.oldPrice <= out.price) {
    if (out.oldPrice < out.price) throw new InputError("The sale price must be lower than the normal price.");
    out.oldPrice = null;
  }
  return out;
}

export function readCategory(v: unknown): string {
  const c = String(v || "");
  if (!(c in categoryLabels)) throw new InputError("Choose what kind of product this is.");
  return c;
}

/** Unisex interests live inside Unisex, and edits live inside Women's. */
export function readCollections(v: unknown): CollectionSlug[] {
  if (!Array.isArray(v)) return [];
  const set = new Set(v.map(String).filter((s) => (PLACEABLE as string[]).includes(s)));
  for (const s of [...set]) {
    const parent = COLLECTIONS[s]?.parent?.href.split("/").pop();
    if (parent) set.add(parent);
  }
  return PLACEABLE.filter((s) => set.has(s));
}

export const readGarment = (v: unknown): string | null => (typeof v === "string" && v in GARMENTS ? v : null);

/** Makes sure the collections table exists, so the owner never has to. */
export async function ensureMerchTable() {
  await requireDb().execute(
    sql`CREATE TABLE IF NOT EXISTS product_merch (product_id TEXT PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE, collections JSONB NOT NULL DEFAULT '[]', garment TEXT, supplier JSONB NOT NULL DEFAULT '{}', updated_at TIMESTAMPTZ DEFAULT NOW())`
  );
}

/** Saves only what was sent, so callers that know nothing about collections keep them. */
export async function saveMerch(productId: string, b: Record<string, unknown>) {
  const set: { collections?: CollectionSlug[]; garment?: string | null } = {};
  if ("collections" in b) set.collections = readCollections(b.collections);
  if ("garment" in b) set.garment = readGarment(b.garment);
  if (!Object.keys(set).length) return;
  await ensureMerchTable();
  await requireDb()
    .insert(productMerch)
    .values({ productId, collections: set.collections ?? [], garment: set.garment ?? null })
    .onConflictDoUpdate({ target: productMerch.productId, set: { ...set, updatedAt: new Date() } });
}
