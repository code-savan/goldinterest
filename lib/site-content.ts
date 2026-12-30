import { unstable_cache } from "next/cache";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { DEFAULT_CATEGORIES, DEFAULT_CONTENT, DEFAULT_DEAL, DEFAULT_FAQ, DEFAULT_FOOTER, DEFAULT_HOME, DEFAULT_LAYOUT, DEFAULT_SECTIONS, fullOrder, type CategoriesContent, type ContentKey, type SiteContent } from "@/lib/content";

export * from "@/lib/content";

const KEYS = Object.keys(DEFAULT_CONTENT) as ContentKey[];

/* ---------- Clean-up of copy saved before the 2026 relaunch ---------- */

// Old saved copy names a street address and makes material and customs claims
// that no longer hold. Saved text is only used when it is free of them.
const STALE = /barcelona|mallorca|dut(y|ies)|\d+\s?gsm|\bstudio\b|garment.dyed|most loved|aurum|gold foil/i;

function keepFresh<T extends object>(saved: T, fallback: T): T {
  const out = { ...saved } as Record<string, unknown>;
  for (const [k, v] of Object.entries(out)) {
    if (typeof v === "string" && STALE.test(v)) out[k] = (fallback as Record<string, unknown>)[k];
  }
  return out as T;
}

const list = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
const map = <T extends object>(v: unknown): T => (v && typeof v === "object" && !Array.isArray(v) ? (v as T) : ({} as T));

function clean(c: SiteContent, own: Set<string>): SiteContent {
  const items = list<{ q: string; a: string }>(c.faq.items);
  const outdated = !own.has("faq") && (items.length === 0 || items.some((i) => STALE.test(i.a)));
  // Anything saved from the current admin is the owner's own wording and is left exactly as typed.
  const fresh = <T extends object>(key: ContentKey, saved: T, fallback: T) => (own.has(key) ? saved : keepFresh(saved, fallback));
  return {
    ...c,
    home: { ...c.home, slides: Array.isArray(c.home.slides) && (own.has("home") || c.home.slides.length) ? c.home.slides : DEFAULT_HOME.slides },
    layout: {
      order: fullOrder(c.layout.order),
      hidden: list(c.layout.hidden),
      titles: map(c.layout.titles),
      subs: map(c.layout.subs),
      picks: map(c.layout.picks),
      tiles: { order: list(c.layout.tiles?.order), hidden: list(c.layout.tiles?.hidden) },
      cards: map(c.layout.cards ?? DEFAULT_LAYOUT.cards),
    },
    deal: { ...DEFAULT_DEAL, ...c.deal, productIds: list(c.deal.productIds) },
    faq: { ...fresh("faq", c.faq, DEFAULT_FAQ), items: outdated ? DEFAULT_FAQ.items : items },
    contact: { ...c.contact, address: "" },
    sections: fresh("sections", c.sections, DEFAULT_SECTIONS),
    footer: fresh("footer", c.footer, DEFAULT_FOOTER),
  };
}

/* ---------- Reads (cached, self-creating table) ---------- */

export async function getSiteContent(): Promise<SiteContent> {
  if (!db) return DEFAULT_CONTENT;
  return getCachedContent();
}

const getCachedContent = unstable_cache(
  async (): Promise<SiteContent> => {
    try {
      await db!.execute(sql`CREATE TABLE IF NOT EXISTS site_content (key TEXT PRIMARY KEY, value JSONB NOT NULL DEFAULT '{}', updated_at TIMESTAMPTZ DEFAULT NOW())`);
      const rows = await db!.execute(sql`SELECT key, value FROM site_content`);
      const out = { ...DEFAULT_CONTENT } as SiteContent;
      const own = new Set<string>();
      for (const r of rows.rows as unknown as { key: string; value: unknown }[]) {
        if (KEYS.includes(r.key as ContentKey) && r.value && typeof r.value === "object") {
          (out as Record<string, unknown>)[r.key] = { ...(DEFAULT_CONTENT[r.key as ContentKey] as object), ...(r.value as object) };
          if ((r.value as { own?: boolean }).own) own.add(r.key);
        }
      }
      // Deep-merge category images so a partial save never blanks the other tiles.
      out.categories = {
        images: { ...DEFAULT_CATEGORIES.images, ...((out.categories as CategoriesContent | undefined)?.images ?? {}) },
      };
      return clean(out, own);
    } catch {
      return DEFAULT_CONTENT;
    }
  },
  ["site-content-v4"],
  { tags: ["site-content"], revalidate: 300 }
);
