import { unstable_cache } from "next/cache";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { SHIPPING, SHIPS_TO } from "@/lib/shipping";
import { BRAND } from "@/lib/visuals";

/* ---------- Types ---------- */

export type FaqItem = { q: string; a: string };
export type FaqContent = {
  kicker: string;
  titleA: string;
  titleAccent: string;
  sub: string;
  note: string;
  items: FaqItem[];
};

export type SocialNetwork = "instagram" | "tiktok" | "pinterest" | "facebook" | "youtube" | "x";
export type SocialLink = { id: string; network: SocialNetwork; url: string; active: boolean };
export type SocialsContent = { links: SocialLink[] };

export type ContactContent = { email: string; hours: string; address: string };

export type SectionsContent = {
  categoriesKicker: string;
  categoriesTitleA: string;
  categoriesTitleAccent: string;
  categoriesTitleB: string;
  categoriesSub: string;
  featuredKicker: string;
  featuredTitleA: string;
  featuredTitleAccent: string;
  featuredTitleB: string;
  featuredSub: string;
  wallpapersKicker: string;
  wallpapersTitleA: string;
  wallpapersTitleAccent: string;
  wallpapersTitleB: string;
  wallpapersSub: string;
  apparelKicker: string;
  apparelTitleA: string;
  apparelTitleAccent: string;
  apparelTitleB: string;
  apparelSub: string;
  visitKicker: string;
  visitTitleA: string;
  visitTitleAccent: string;
  visitSub: string;
};

export type FooterContent = { blurb: string; bottomNote: string };

export type CategoriesContent = { images: Record<string, string> };

/** A large banner at the top of the home page. */
export type HomeSlide = {
  id: string;
  title: string;
  text: string;
  cta: string;
  href: string;
  image: string;
  /** Softer women's styling. */
  women?: boolean;
  /** Which part of the picture stays in view on phones. */
  focus?: string;
  active: boolean;
};
export type HomeContent = { slides: HomeSlide[]; shippingTitle: string; shippingText: string };

/** The discount code shown to every shopper. Blank means no coupon strip. */
export type OfferContent = { code: string; text: string };

export type SiteContent = {
  home: HomeContent;
  offer: OfferContent;
  faq: FaqContent;
  socials: SocialsContent;
  contact: ContactContent;
  sections: SectionsContent;
  footer: FooterContent;
  categories: CategoriesContent;
};

export type ContentKey = keyof SiteContent;

/* ---------- Defaults (mirror the current storefront copy) ---------- */

export const DEFAULT_FAQ: FaqContent = {
  kicker: "FAQ",
  titleA: "Frequently",
  titleAccent: "Asked",
  sub: "Everything you need to know before you order. Still unsure? Email us, we answer every message.",
  note: "All sales final. See details inside.",
  items: [
    {
      q: "What do you sell?",
      a: "Graphic T-shirts, hoodies and sweatshirts, plus wallpapers, printable posters and framed wall art for the home.",
    },
    {
      q: "Where do you ship, and what does it cost?",
      a: `${SHIPPING.cost}. We ship to the ${SHIPS_TO}. Orders are made after you buy them, which takes ${SHIPPING.production}, and delivery time is added on top.`,
    },
    {
      q: "How long will my order take?",
      a: SHIPPING.zones.map((z) => `${z.name}: ${z.fashion} for clothing and bags, ${z.decor} for wall art and home décor.`).join(" ") + ` These are estimates and come after the ${SHIPPING.production} it takes to make your order.`,
    },
    {
      q: "Will I pay customs or import taxes?",
      a: "Orders that cross a customs border can be charged import tax or duty by the destination country. If that happens, the carrier will contact you before delivery.",
    },
    {
      q: "How do I choose the right size?",
      a: "Every clothing page has a size guide with garment measurements in inches and centimetres. Compare them with something you already own. Sizes differ between styles, so check the guide for each one.",
    },
    {
      q: "What is your return and refund policy?",
      a: "All sales are final for change of mind, wrong size or colour choice, except where the law in your country gives you the right to cancel. If an item arrives damaged, faulty or is not what you ordered, email us within 48 hours of delivery with photos and we will replace or refund it.",
    },
    {
      q: "How can I check on my order?",
      a: "Use the Find an order page with your order number and the email you used at checkout, or email us and we will look it up for you.",
    },
  ],
};

export const DEFAULT_SOCIALS: SocialsContent = {
  links: [
    { id: "instagram", network: "instagram", url: "", active: true },
    { id: "tiktok", network: "tiktok", url: "", active: true },
    { id: "pinterest", network: "pinterest", url: "", active: true },
  ],
};

export const DEFAULT_CONTACT: ContactContent = {
  email: "hello@goldinterest.com",
  hours: "Mon to Fri, 10am to 6pm CET",
  address: "",
};

export const DEFAULT_SECTIONS: SectionsContent = {
  categoriesKicker: "Shop by Category",
  categoriesTitleA: "Everything",
  categoriesTitleAccent: "we make,",
  categoriesTitleB: "curated by use",
  categoriesSub:
    "Clothing, wallpapers, printable posters and framed wall art.",
  featuredKicker: "Featured Collection",
  featuredTitleA: "Editors'",
  featuredTitleAccent: "picks,",
  featuredTitleB: "worn and hung",
  featuredSub: "A short edit from across the store. Free shipping on everything.",
  wallpapersKicker: "Art for Your Screen, Your Space",
  wallpapersTitleA: "Wallpaper",
  wallpapersTitleAccent: "Packs",
  wallpapersTitleB: "Printable Posters",
  wallpapersSub: "Wallpapers, printable posters and framed wall art for the rooms you live in.",
  apparelKicker: "Find Your Interest",
  apparelTitleA: "Hoodies &",
  apparelTitleAccent: "Tee Shirts,",
  apparelTitleB: "softly made",
  apparelSub: "Graphic T-shirts, hoodies and sweatshirts.",
  visitKicker: "Visit the Shop",
  visitTitleA: "All products,",
  visitTitleAccent: "one place",
  visitSub:
    "featured pieces and the full catalog with free shipping on every order, worldwide. All sales final.",
};

export const DEFAULT_FOOTER: FooterContent = {
  blurb:
    "Fashion, wall art and home décor for people who dress and decorate around what they love. Established 2024.",
  bottomNote: "All sales final. See Returns and Refunds for our damaged goods policy.",
};

export const DEFAULT_CATEGORIES: CategoriesContent = {
  images: {
    "wallpaper-packs": "https://images.unsplash.com/photo-1616047006789-b7af5afb8c20?w=600&auto=format&fit=crop&q=60",
    "printable-posters": "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=600&auto=format&fit=crop&q=60",
    "frame-wall-art": "https://images.unsplash.com/photo-1618221469555-7f3ad97540d6?w=600&auto=format&fit=crop&q=60",
    hoodies: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&auto=format&fit=crop&q=60",
    "tee-shirts": "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&auto=format&fit=crop&q=60",
  },
};

export const DEFAULT_HOME: HomeContent = {
  slides: [
    { id: "unisex", title: "Wear what you love", text: "Original graphics across anime, gaming, animals and concept art, on tees, hoodies and sweatshirts.", cta: "Shop Unisex", href: "/collections/unisex", image: BRAND.heroUnisex, focus: "78% 30%", active: true },
    { id: "women", title: "The Women’s Collection", text: "Relaxed shapes and soft colour for getaways, good mornings and days off.", cta: "Shop Women’s", href: "/collections/women", image: BRAND.heroWomen, women: true, focus: "80% 30%", active: true },
    { id: "new", title: "New arrivals", text: "The latest pieces to join the store, all in one place.", cta: "Shop new arrivals", href: "/collections/new-arrivals", image: BRAND.heroNew, focus: "78% 30%", active: true },
    { id: "decor", title: "Art for your space", text: "Wallpapers, printable posters and framed wall art for the rooms you live in.", cta: "Shop wall art and décor", href: "/collections/wall-art", image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6", active: true },
  ],
  shippingTitle: "Free shipping on every order",
  shippingText: `To the ${SHIPS_TO}. No minimum.`,
};

export const DEFAULT_OFFER: OfferContent = { code: "", text: "" };

export const DEFAULT_CONTENT: SiteContent = {
  home: DEFAULT_HOME,
  offer: DEFAULT_OFFER,
  faq: DEFAULT_FAQ,
  socials: DEFAULT_SOCIALS,
  contact: DEFAULT_CONTACT,
  sections: DEFAULT_SECTIONS,
  footer: DEFAULT_FOOTER,
  categories: DEFAULT_CATEGORIES,
};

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

function clean(c: SiteContent): SiteContent {
  const items = Array.isArray(c.faq.items) ? c.faq.items : [];
  const outdated = items.some((i) => STALE.test(i.a));
  return {
    ...c,
    home: { ...c.home, slides: Array.isArray(c.home.slides) && c.home.slides.length ? c.home.slides : DEFAULT_HOME.slides },
    faq: { ...keepFresh(c.faq, DEFAULT_FAQ), items: outdated || items.length === 0 ? DEFAULT_FAQ.items : items },
    contact: { ...c.contact, address: "" },
    sections: keepFresh(c.sections, DEFAULT_SECTIONS),
    footer: keepFresh(c.footer, DEFAULT_FOOTER),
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
      for (const r of rows.rows as unknown as { key: string; value: unknown }[]) {
        if (KEYS.includes(r.key as ContentKey) && r.value && typeof r.value === "object") {
          (out as Record<string, unknown>)[r.key] = { ...(DEFAULT_CONTENT[r.key as ContentKey] as object), ...(r.value as object) };
        }
      }
      // Deep-merge category images so a partial save never blanks the other tiles.
      out.categories = {
        images: { ...DEFAULT_CATEGORIES.images, ...((out.categories as CategoriesContent | undefined)?.images ?? {}) },
      };
      return clean(out);
    } catch {
      return DEFAULT_CONTENT;
    }
  },
  ["site-content-v3"],
  { tags: ["site-content"], revalidate: 300 }
);
