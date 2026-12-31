import { getSiteContent } from "@/lib/site-content";
import { cache } from "react";
import { asc, desc, eq, inArray } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { db } from "@/db";
import { orders, productMerch, products, promos, settings, webhookEvents } from "@/db/schema";
import type { OrderItem } from "@/db/schema";
import { products as staticProducts, type Category, type Product, type ProductColor } from "@/lib/products";
import { LEGACY_COLLECTIONS, type CollectionSlug } from "@/lib/collections";
import { GARMENTS, type GarmentKey } from "@/lib/garments";
import { draftProducts } from "@/lib/launch";

export type { OrderItem };

export type DbOrder = typeof orders.$inferSelect;
export type DbPromo = typeof promos.$inferSelect;
export type StoreSettings = typeof settings.$inferSelect;

type ProductRow = typeof products.$inferSelect;

type Merch = { collections: string[]; garment: string | null };

/** Older rows sometimes hold a plain string where a list is expected. */
const asList = (v: unknown): string[] =>
  Array.isArray(v) ? v.map(String) : typeof v === "string" && v.trim() ? [v] : [];

/** Stock photos the image host has since removed. Stored products may still list them. */
const GONE = ["photo-1444703686983-3d5158dd1200", "photo-1577083552792-a92a68f971a5", "photo-1578681994506-b8f463cea48a"];
const liveImages = (l: string[]) => l.filter((u) => !GONE.some((g) => u.includes(g)));

/** "Bestseller" is only ever shown from real sales, never from a typed badge. */
const cleanBadge = (b: string | null | undefined) => (b && !/best\s*-?seller/i.test(b) ? b : undefined);

function rowToProduct(r: ProductRow, merch?: Merch): Product {
  // Guard the storefront against blank or duplicated color names
  // (they render as duplicate React keys and untaggable swatches).
  const seen = new Set<string>();
  const colors = ((r.colors as ProductColor[]) ?? []).filter((c) => {
    const name = (c.name || "").trim().toLowerCase();
    if (!name || seen.has(name)) return false;
    seen.add(name);
    return true;
  });
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    category: r.category as Category,
    price: Number(r.price),
    oldPrice: r.oldPrice != null ? Number(r.oldPrice) : undefined,
    rating: Number(r.rating ?? 4.8),
    reviews: r.reviews ?? 0,
    colors,
    sizes: (r.sizes as string[] | null) ?? undefined,
    description: r.description ?? "",
    details: asList(r.details),
    images: liveImages(asList(r.images)),
    badge: cleanBadge(r.badge),
    collections: (merch?.collections?.length ? merch.collections : LEGACY_COLLECTIONS[r.id] ?? []) as CollectionSlug[],
    garment: merch?.garment && merch.garment in GARMENTS ? (merch.garment as GarmentKey) : undefined,
    createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : undefined,
  };
}

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  if (!db) return fallback;
  try {
    return await fn();
  } catch {
    return fallback;
  }
}

/* ---------- Storefront reads (DB first, static fallback) ---------- */

/** Collections and garment per product. Empty until migration 006 has run. */
async function getMerch(): Promise<Map<string, Merch>> {
  return safe(async () => {
    const rows = await db!
      .select({ id: productMerch.productId, collections: productMerch.collections, garment: productMerch.garment })
      .from(productMerch);
    return new Map(rows.map((r) => [r.id, { collections: asList(r.collections), garment: r.garment }]));
  }, new Map());
}

const staticCatalog = staticProducts.map((p) => ({
  ...p,
  badge: cleanBadge(p.badge),
  collections: LEGACY_COLLECTIONS[p.id] ?? [],
}));

/** For the admin, which reads products and their collections separately. */
export const getStoredMerch = getMerch;

/** A product's collections, the same way the shop reads them. */
export const storedCollections = (id: string, merch: Map<string, Merch>): string[] => { const own = merch.get(id)?.collections; return own?.length ? own : LEGACY_COLLECTIONS[id] ?? []; };

/** Real, stored products only. Checkout and admin use this. */
export const getStoredProducts = cache(async (activeOnly = true): Promise<Product[]> => {
  return safe(async () => {
    const q = db!.select().from(products);
    const [rows, merch] = await Promise.all([
      activeOnly ? q.where(eq(products.active, true)).orderBy(asc(products.createdAt)) : q.orderBy(asc(products.createdAt)),
      getMerch(),
    ]);
    if (rows.length === 0) return staticCatalog;
    return rows.map((r) => rowToProduct(r, merch.get(r.id)));
  }, staticCatalog);
});

/**
 * What shoppers see. With SHOW_DRAFTS=1 (local preview only) the prepared
 * launch pieces are mixed in, so they can be reviewed before they are stored.
 */
export async function getProducts(activeOnly = true): Promise<Product[]> {
  const stored = await getStoredProducts(activeOnly);
  if (process.env.SHOW_DRAFTS !== "1") return stored;
  const have = new Set(stored.map((p) => p.id));
  return [...stored, ...draftProducts().filter((d) => !have.has(d.id))];
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  const want = normalizeSlug(slug);
  return (await getProducts(true)).find((p) => normalizeSlug(p.slug) === want);
}

/* ---------- Bestsellers: only from real, paid sales ---------- */

const PAID = ["paid", "preparing", "shipped", "delivered"];
/** Below this many paid orders a ranking would be noise, so none is shown. */
const MIN_PAID_ORDERS = 25;
const MIN_UNITS = 3;

const cachedBestsellers = unstable_cache(
  async (): Promise<string[]> =>
    safe(async () => {
      const rows = await db!.select({ items: orders.items }).from(orders).where(inArray(orders.status, PAID));
      if (rows.length < MIN_PAID_ORDERS) return [];
      const units = new Map<string, number>();
      for (const r of rows) for (const i of r.items as OrderItem[]) units.set(i.productId, (units.get(i.productId) ?? 0) + i.quantity);
      return [...units].filter(([, n]) => n >= MIN_UNITS).sort((x, y) => y[1] - x[1]).slice(0, 12).map(([id]) => id);
    }, []),
  ["bestsellers"],
  { revalidate: 3600 }
);
export const getBestsellerIds = async (): Promise<string[]> => (db ? cachedBestsellers() : []);

/**
 * Page params can arrive percent-encoded ("Nightcrawlers%20only") when the
 * route also defines generateStaticParams, and stored slugs were not always
 * URL-safe. Normalize both sides so lookups never 404 on encoding or case.
 */
function normalizeSlug(s: string): string {
  let out = s;
  try {
    out = decodeURIComponent(out);
  } catch {
    // Keep the raw value if it isn't valid percent-encoding.
  }
  return out.trim().toLowerCase();
}

export async function getProductById(id: string): Promise<Product | undefined> {
  return safe(async () => {
    const rows = await db!.select().from(products).where(eq(products.id, id));
    return rows[0] ? rowToProduct(rows[0]) : staticProducts.find((p) => p.id === id);
  }, staticProducts.find((p) => p.id === id));
}

export type HeroImages = {
  avatar1: string;
  avatar2: string;
  avatar3: string;
  cardWallpaper: string;
  cardApparel: string;
  mobileCard1: string;
  mobileCard2: string;
};

export const DEFAULT_HERO_IMAGES: HeroImages = {
  avatar1: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=64&auto=format&fit=crop&q=60",
  avatar2: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=64&auto=format&fit=crop&q=60",
  avatar3: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&auto=format&fit=crop&q=60",
  cardWallpaper: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&auto=format&fit=crop&q=60",
  cardApparel: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&auto=format&fit=crop&q=60",
  mobileCard1: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=200&auto=format&fit=crop&q=60",
  mobileCard2: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=200&auto=format&fit=crop&q=60",
};

export const DEFAULT_SETTINGS = {
  featuredIds: ["1", "2", "3", "4", "7", "9"],
  announcement: "Free shipping to the US, UK, Canada and the rest of the world",
  heroKicker: "Gold Interest, Est. 2024",
  heroTitleTop: "Everything",
  heroTitleAccent: "for your",
  heroTitleBottom: "Space",
  heroSubtitle:
    "Wallpapers, printable posters, framed wall art and apparel. Carefully made with a smooth matte finish, heavyweight cotton and small gold details. Free shipping on every order.",
  heroImage: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6",
  heroImages: DEFAULT_HERO_IMAGES,
};

export async function getSettings(): Promise<StoreSettings & typeof DEFAULT_SETTINGS> {
  if (!db) return { id: 1, ...DEFAULT_SETTINGS };
  return getCachedSettings();
}

// Homepage settings change rarely but are read on every page render —
// cache across requests and invalidate on save (see /api/admin/settings).
const getCachedSettings = unstable_cache(
  async (): Promise<StoreSettings & typeof DEFAULT_SETTINGS> => {
    return safe(async () => {
      const rows = await db!.select().from(settings).where(eq(settings.id, 1));
      const s = rows[0];
      if (!s) return { id: 1, ...DEFAULT_SETTINGS };
      return {
        id: 1,
        featuredIds: s.featuredIds?.length ? s.featuredIds : DEFAULT_SETTINGS.featuredIds,
        announcement: s.announcement || DEFAULT_SETTINGS.announcement,
        heroKicker: s.heroKicker || DEFAULT_SETTINGS.heroKicker,
        heroTitleTop: s.heroTitleTop || DEFAULT_SETTINGS.heroTitleTop,
        heroTitleAccent: s.heroTitleAccent || DEFAULT_SETTINGS.heroTitleAccent,
        heroTitleBottom: s.heroTitleBottom || DEFAULT_SETTINGS.heroTitleBottom,
        heroSubtitle: s.heroSubtitle || DEFAULT_SETTINGS.heroSubtitle,
        heroImage: s.heroImage || DEFAULT_SETTINGS.heroImage,
        heroImages: { ...DEFAULT_HERO_IMAGES, ...((s.heroImages as Partial<HeroImages> | null) ?? {}) },
      };
    }, { id: 1, ...DEFAULT_SETTINGS });
  },
  ["store-settings"],
  { tags: ["store-settings"], revalidate: 300 }
);

export async function getFeaturedProducts(limit = 6): Promise<Product[]> {
  const [s, all] = await Promise.all([getSettings(), getProducts(true)]);
  const byId = new Map(all.map((p) => [p.id, p]));
  const picked = s.featuredIds.map((id) => byId.get(id)).filter(Boolean) as Product[];
  if (picked.length > 0) return picked.slice(0, limit);
  return all.slice(0, limit);
}

export async function getPromoByCode(code: string): Promise<DbPromo | undefined> {
  if (!db) return undefined;
  try {
    const rows = await db.select().from(promos).where(eq(promos.code, code.trim().toUpperCase()));
    const p = rows[0];
    if (!p || !p.active) return undefined;
    if (p.expiresAt && p.expiresAt < new Date()) return undefined;
    if (p.usageLimit != null && (p.usedCount ?? 0) >= p.usageLimit) return undefined;
    return p;
  } catch {
    return undefined;
  }
}

export type PublicOffer = { code: string; label: string; text: string; endsAt?: string };

/** The code the owner chose to show in the shop, only while it really works at checkout. */
export async function getPublicOffer(): Promise<PublicOffer | undefined> {
  const { offer } = await getSiteContent();
  if (!offer.code) return undefined;
  const p = await getPromoByCode(offer.code);
  if (!p) return undefined;
  const label = p.kind === "fixed" ? `$${Number(p.value).toFixed(Number(p.value) % 1 ? 2 : 0)} off` : `${Number(p.value)}% off`;
  return { code: p.code, label, text: offer.text.trim(), endsAt: p.expiresAt ? new Date(p.expiresAt).toISOString() : undefined };
}

export function promoDiscount(promo: DbPromo, subtotal: number): number {
  const d = promo.kind === "fixed" ? Number(promo.value) : (subtotal * Number(promo.value)) / 100;
  return Math.min(Math.max(0, Math.round(d * 100) / 100), subtotal);
}

/* ---------- Admin writes (DB required) ---------- */

export function requireDb() {
  if (!db) throw new Error("Database is not connected. Add DATABASE_URL and run db/migrate.sql.");
  return db;
}

export async function adminProductCount(): Promise<number | null> {
  if (!db) return null;
  try {
    const rows = await db.select({ id: products.id }).from(products);
    return rows.length;
  } catch {
    return null;
  }
}

export async function getOrder(id: string): Promise<DbOrder | undefined> {
  if (!db) return undefined;
  try {
    const rows = await db.select().from(orders).where(eq(orders.id, id));
    return rows[0];
  } catch {
    return undefined;
  }
}

export async function listOrders(limit = 100): Promise<DbOrder[]> {
  if (!db) return [];
  try {
    return await db.select().from(orders).orderBy(desc(orders.createdAt)).limit(limit);
  } catch {
    return [];
  }
}

export async function orderStats() {
  const list = await listOrders(500);
  const paid = list.filter((o) => ["paid", "preparing", "shipped", "delivered"].includes(o.status));
  const revenue = paid.reduce((a, o) => a + Number(o.total), 0);
  const byStatus: Record<string, number> = {};
  for (const o of list) byStatus[o.status] = (byStatus[o.status] ?? 0) + 1;
  return { revenue, total: list.length, byStatus, recent: list.slice(0, 6) };
}

export async function claimWebhookEvent(id: string): Promise<boolean> {
  if (!db) return true;
  try {
    await db.insert(webhookEvents).values({ id });
    return true;
  } catch {
    return false;
  }
}
