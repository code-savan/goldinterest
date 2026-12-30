import type { Category, Product } from "@/lib/products";

export type CollectionSlug =
  | "unisex" | "anime" | "concept-art" | "animals" | "gaming"
  | "women" | "getaway" | "self-love" | "off-duty";

export const DECOR: Category[] = ["wallpaper-packs", "printable-posters", "frame-wall-art"];
export const FASHION: Category[] = ["tee-shirts", "hoodies", "sweatshirts", "tank-tops", "tote-bags"];

export type CollectionInfo = {
  slug: string;
  title: string;
  /** Short label for tiles and menus. */
  label: string;
  blurb: string;
  women?: boolean;
  parent?: { label: string; href: string };
};

const UNISEX = { label: "Unisex Collection", href: "/collections/unisex" };
const WOMEN = { label: "Women's Collection", href: "/collections/women" };

export const COLLECTIONS: Record<string, CollectionInfo> = {
  unisex: { slug: "unisex", title: "Unisex Collection", label: "Unisex", blurb: "Graphic T-shirts, hoodies and sweatshirts drawn around the things you love." },
  anime: { slug: "anime", title: "Anime", label: "Anime", blurb: "Quiet trains, late skies and the feeling of a last episode.", parent: UNISEX },
  "concept-art": { slug: "concept-art", title: "Concept Art", label: "Concept Art", blurb: "Imagined places and impossible structures, drawn to be worn.", parent: UNISEX },
  animals: { slug: "animals", title: "Animals", label: "Animals", blurb: "Wild things with a graphic edge.", parent: UNISEX },
  gaming: { slug: "gaming", title: "Gaming", label: "Gaming", blurb: "For late sessions, second tries and one more level.", parent: UNISEX },
  women: { slug: "women", title: "Women's Collection", label: "Women's", blurb: "Relaxed shapes, soft colour and graphics worth getting dressed for.", women: true },
  getaway: { slug: "getaway", title: "The Getaway Edit", label: "The Getaway Edit", blurb: "Beach days, long weekends and being happily out of office.", women: true, parent: WOMEN },
  "self-love": { slug: "self-love", title: "The Self-Love Edit", label: "The Self-Love Edit", blurb: "Matcha, good intentions and a little more confidence.", women: true, parent: WOMEN },
  "off-duty": { slug: "off-duty", title: "The Off-Duty Edit", label: "The Off-Duty Edit", blurb: "Summer days, holiday moods and nothing on the calendar.", women: true, parent: WOMEN },
  "wall-art": { slug: "wall-art", title: "Wall Art & Home Décor", label: "Wall Art & Home Décor", blurb: "Wallpapers, printable posters and framed wall art for the rooms you live in." },
  "new-arrivals": { slug: "new-arrivals", title: "New Arrivals", label: "New Arrivals", blurb: "The latest pieces to join the store." },
  bestsellers: { slug: "bestsellers", title: "Bestsellers", label: "Bestsellers", blurb: "The pieces our customers order most." },
  sale: { slug: "sale", title: "Sale", label: "Sale", blurb: "Reduced prices while they last." },
};

export const INTERESTS = ["anime", "concept-art", "animals", "gaming"] as const;
export const EDITS = ["getaway", "self-love", "off-duty"] as const;

/** Live products that predate collections. Database values always win. */
export const LEGACY_COLLECTIONS: Record<string, CollectionSlug[]> = {
  "9": ["unisex"], "10": ["unisex"], "11": ["unisex"],
  "12": ["unisex"], "13": ["unisex"], "14": ["unisex"],
  "p-mu2lzy5n": ["unisex", "animals"],
};

const newest = (a: Product, b: Product) => (b.createdAt ?? "").localeCompare(a.createdAt ?? "");

export function productsIn(slug: string, all: Product[], bestsellerIds: string[] = []): Product[] {
  switch (slug) {
    case "wall-art":
      return all.filter((p) => DECOR.includes(p.category));
    case "new-arrivals":
      return [...all].sort(newest).slice(0, 24);
    case "sale":
      return all.filter((p) => p.oldPrice != null && p.oldPrice > p.price);
    case "bestsellers":
      return bestsellerIds.map((id) => all.find((p) => p.id === id)).filter((p): p is Product => Boolean(p));
    default:
      return all.filter((p) => p.collections?.includes(slug as CollectionSlug));
  }
}

export const isWomens = (p: Product) => Boolean(p.collections?.includes("women"));

/* ---------- Navigation: only ever links to something with products in it ---------- */

export type NavLink = { label: string; href: string };
export type NavGroup = { title: string; href: string; links: NavLink[]; women?: boolean };
export type NavData = {
  fashion: NavGroup[];
  decor: NavLink[];
  newArrivals: boolean;
  bestsellers: boolean;
  sale: boolean;
};

export function buildNav(all: Product[], bestsellerIds: string[]): NavData {
  const has = (slug: string) => productsIn(slug, all, bestsellerIds).length > 0;
  const link = (slug: string): NavLink => ({ label: COLLECTIONS[slug].label, href: `/collections/${slug}` });
  const women = productsIn("women", all);
  const types: [Category, string][] = [["tee-shirts", "T-Shirts"], ["hoodies", "Hoodies"], ["sweatshirts", "Sweatshirts"], ["tank-tops", "Tank Tops"], ["tote-bags", "Tote Bags"]];
  const fashion: NavGroup[] = [];
  if (has("unisex")) fashion.push({ title: "Unisex Collection", href: "/collections/unisex", links: INTERESTS.filter(has).map(link) });
  if (women.length)
    fashion.push({
      title: "Women's Collection",
      href: "/collections/women",
      women: true,
      links: [
        ...types.filter(([t]) => women.some((p) => p.category === t)).map(([t, label]) => ({ label, href: `/collections/women?type=${t}` })),
        ...EDITS.filter(has).map(link),
      ],
    });
  const decorLabels: [Category, string][] = [["wallpaper-packs", "Wallpapers"], ["printable-posters", "Printable Posters"], ["frame-wall-art", "Framed Wall Art"]];
  return {
    fashion,
    decor: decorLabels.filter(([t]) => all.some((p) => p.category === t)).map(([t, label]) => ({ label, href: `/collections/wall-art?type=${t}` })),
    newArrivals: all.length > 0,
    bestsellers: has("bestsellers"),
    sale: has("sale"),
  };
}
