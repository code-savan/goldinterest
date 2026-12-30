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

/** Every block of the home page, in its starting order. */
export const SECTIONS = ["banners", "tiles", "collections", "sale", "new", "interests", "edits", "bestsellers", "decor", "more", "shipping"] as const;
export type SectionId = (typeof SECTIONS)[number];

/** The owner's own words and pictures for a collection or shortcut. Blank means the built-in one. */
export type CardContent = { title?: string; blurb?: string; image?: string; /** Round shortcut picture. */ tile?: string };

/** How the home page is arranged. */
export type LayoutContent = {
  order: SectionId[];
  hidden: SectionId[];
  titles: Partial<Record<SectionId, string>>;
  subs: Partial<Record<SectionId, string>>;
  /** Products kept at the front of a row. */
  picks: Partial<Record<SectionId, string[]>>;
  tiles: { order: string[]; hidden: string[] };
  cards: Record<string, CardContent>;
};

/** The special deal pop-up. */
export type DealOften = "visit" | "day" | "days3" | "week" | "once";
export type DealContent = {
  on: boolean;
  productIds: string[];
  kicker: string;
  text: string;
  cta: string;
  often: DealOften;
  /** Seconds of browsing before it appears. */
  delay: number;
  /** Last day, as YYYY-MM-DD. Blank means no end. */
  endsAt: string;
  /** Changes whenever there is a new deal, so shoppers who closed the last one see it. */
  stamp: string;
};

/** One heading and its text on an information page. See components/page-text.tsx for the simple marks it understands. */
export type PageBlock = { h: string; t: string };
export type PagesContent = {
  about: { title: string; text: string };
  shipping: PageBlock[];
  returns: PageBlock[];
};

export type SiteContent = {
  pages: PagesContent;
  home: HomeContent;
  layout: LayoutContent;
  deal: DealContent;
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

export const SECTION_TITLES: Partial<Record<SectionId, string>> = {
  sale: "On sale now",
  new: "New arrivals",
  interests: "What are you into?",
  edits: "Women’s edits",
  bestsellers: "Bestsellers",
  decor: "Wall art & home décor",
  more: "More to explore",
};

export const DEFAULT_LAYOUT: LayoutContent = {
  order: [...SECTIONS],
  hidden: [],
  titles: {},
  subs: {},
  picks: {},
  tiles: { order: [], hidden: [] },
  cards: {},
};

export const DEFAULT_PAGES: PagesContent = {
  about: {
    title: "Wear it, hang it, live with it.",
    text: "Gold Interest is a fashion and lifestyle brand established in 2024. We make graphic clothing, wall art and pieces for the home, all built around the things people are actually into: a film they grew up on, an animal they love, a slow weekend somewhere warm.\n\nOur clothing and prints are made after you order them. That takes a few days longer, and it means we do not make pieces nobody asked for.",
  },
  shipping: [
    { h: "Cost", t: `${SHIPPING.cost}, with no minimum spend.` },
    { h: "Where we ship", t: "We ship to the United States, the UK, Canada and the rest of the world. If yours is not listed at checkout, choose Other or email us first." },
    { h: "Delivery times", t: `Your order is made after you buy it, which takes ${SHIPPING.production}. Delivery time is added on top.\n\n{times}\n\nThese are estimates, not guarantees. Customs, weather and busy periods can add time. If you order clothing and wall art together, they may arrive in separate parcels.` },
    { h: "Customs and import taxes", t: "An order that crosses a customs border can be charged import tax or duty by the destination country. If that happens, the carrier will contact you before delivery." },
    { h: "Digital posters", t: "Printable posters sold as a download are not shipped. If your files have not reached you, email us with your order number." },
    { h: "Something late or missing?", t: "Email {email} with your order number and we will look into it with the carrier." },
  ],
  returns: [
    { h: "What we replace or refund", t: "- Items damaged on the way to you\n- Items with a fault, such as a print error or a failed seam\n- The wrong item, size or colour compared with your order" },
    { h: "How to report a problem", t: "Email {email} within 48 hours of delivery with:\n\n1. Your order number\n2. Photos of the item and its packaging\n3. A short description of what is wrong\n\nIf your claim is approved, we send a replacement at no cost or refund the original payment method. Refunds take 5 to 10 business days to appear. If we need the item back, we pay for the return." },
    { h: "What is final sale", t: "We do not offer returns or exchanges for a change of mind, or for a wrong size or colour choice. Please use the [size guide](/help#sizing) on the product page before you order, or email us and we will help you choose." },
    { h: "Your legal rights", t: "This policy does not affect any right you have under the consumer law of the country where you live. Where the law gives you a right to cancel an order, for example in the EU, we honour it. Email {email} to use it." },
  ],
};

export const DEAL_MAX = 4;
export const DEFAULT_DEAL: DealContent = { on: false, productIds: [], kicker: "Special deal", text: "", cta: "Shop the deal", often: "day", delay: 6, endsAt: "", stamp: "" };

/** True while the pop-up's last day has not passed. */
export const dealRunning = (d: Pick<DealContent, "endsAt">, now = Date.now()) => !d.endsAt || now <= Date.parse(`${d.endsAt}T23:59:59Z`);

export const DEFAULT_CONTENT: SiteContent = {
  pages: DEFAULT_PAGES,
  home: DEFAULT_HOME,
  layout: DEFAULT_LAYOUT,
  deal: DEFAULT_DEAL,
  offer: DEFAULT_OFFER,
  faq: DEFAULT_FAQ,
  socials: DEFAULT_SOCIALS,
  contact: DEFAULT_CONTACT,
  sections: DEFAULT_SECTIONS,
  footer: DEFAULT_FOOTER,
  categories: DEFAULT_CATEGORIES,
};

/** Section order with unknown names dropped and any missing block put back in its usual place. */
export function fullOrder(saved: unknown): SectionId[] {
  const out = [...new Set(Array.isArray(saved) ? saved : [])].filter((x): x is SectionId => SECTIONS.includes(x));
  SECTIONS.forEach((id, i) => { if (!out.includes(id)) out.splice(Math.min(i, out.length), 0, id); });
  return out;
}
