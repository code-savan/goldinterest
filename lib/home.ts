import { COLLECTIONS, EDITS, FASHION, INTERESTS, productsIn } from "@/lib/collections";
import { SECTION_TITLES, type SectionId, type SiteContent } from "@/lib/content";
import type { Product } from "@/lib/products";
import { coverFor, typeTiles, type Tile } from "@/lib/tiles";
import { BRAND } from "@/lib/visuals";

/** Rows take turns between product types, so one drop never fills the row. */
export function mixed(list: Product[], n: number) {
  const groups = new Map<string, Product[]>();
  for (const p of list) groups.set(p.category, [...(groups.get(p.category) ?? []), p]);
  const out: Product[] = [];
  for (let i = 0; out.length < n && [...groups.values()].some((g) => g[i]); i++) for (const g of groups.values()) if (g[i] && out.length < n) out.push(g[i]);
  return out;
}

/** The owner's picks first, then the row's usual mix. */
function row(pool: Product[], picks: string[] | undefined, n: number, order: (l: Product[], n: number) => Product[] = mixed) {
  const first = (picks ?? []).flatMap((id) => pool.find((p) => p.id === id) ?? []);
  return [...first, ...order(pool.filter((p) => !first.includes(p)), n)].slice(0, n);
}
const asIs = (l: Product[], n: number) => l.slice(0, n);

export type HomeCard = { slug: string; title: string; blurb: string; image: string };

/**
 * Everything the home page shows, worked out from the products and the owner's choices.
 * The shop and the admin editor both use it, so the editor always matches the real page.
 */
export function buildHome(all: Product[], best: string[], featuredIds: string[], content: Pick<SiteContent, "home" | "layout" | "categories" | "sections">) {
  const { layout, home } = content;
  const inC = (slug: string) => productsIn(slug, all, best);
  const card = (slug: string, image: string): HomeCard => ({
    slug,
    title: layout.cards[slug]?.title || COLLECTIONS[slug].title,
    blurb: layout.cards[slug]?.blurb || COLLECTIONS[slug].blurb,
    image: layout.cards[slug]?.image || image,
  });

  const unisex = inC("unisex"), women = inC("women"), decor = inC("wall-art"), bestsellers = inC("bestsellers"), sale = inC("sale"), newest = inC("new-arrivals");
  const fashion = all.filter((p) => FASHION.includes(p.category));
  const fashionNew = newest.filter((p) => FASHION.includes(p.category));

  // The owner's banners, minus any that lead to an empty collection.
  const opensEmpty = (href: string) => {
    const slug = /^\/collections\/([\w-]+)/.exec(href)?.[1];
    return Boolean(slug && slug in COLLECTIONS && inC(slug).length === 0);
  };
  const slides = home.slides.filter((x) => x.active && x.image && x.title && !opensEmpty(x.href));

  const used = new Set<string>();
  const shortcut = (slug: string): Tile[] => {
    const image = coverFor(slug, all, used);
    return image ? [{ id: slug, label: COLLECTIONS[slug].label.replace(/^The | Edit$/g, ""), image, href: `/collections/${slug}` }] : [];
  };
  const clothes = typeTiles(fashion, "/shop"), art = typeTiles(decor, "/collections/wall-art", content.categories.images);
  const rank = (id: string) => (layout.tiles.order.includes(id) ? layout.tiles.order.indexOf(id) : 999);
  const allTiles = [...clothes, ...INTERESTS.flatMap(shortcut), ...EDITS.flatMap(shortcut), ...art]
    .map((t) => ({ ...t, image: layout.cards[t.id]?.tile || t.image, label: (COLLECTIONS[t.id] && layout.cards[t.id]?.title?.replace(/^The | Edit$/g, "")) || t.label }))
    .sort((a, b) => rank(a.id) - rank(b.id));
  const tiles = allTiles.filter((t) => !layout.tiles.hidden.includes(t.id));

  const doors: HomeCard[] = [
    ...(unisex.length ? [{ ...card("unisex", BRAND.unisex), title: layout.cards.unisex?.title || "Unisex" }] : []),
    ...(women.length ? [{ ...card("women", BRAND.women), title: layout.cards.women?.title || "Women’s" }] : []),
  ];
  const interests = INTERESTS.flatMap((i) => { const p = inC(i)[0]; return p ? [{ ...card(i, p.images[1] ?? p.images[0]), title: layout.cards[i]?.title || COLLECTIONS[i].label }] : []; });
  const edits = EDITS.filter((e) => inC(e).length).map((e) => card(e, BRAND[e]));

  const pools: Partial<Record<SectionId, Product[]>> = { sale, new: newest, edits: women, bestsellers, decor, more: all };
  const arrivals = row(newest, layout.picks.new, 8, (l, n) => mixed(fashionNew.length >= 8 ? l.filter((p) => FASHION.includes(p.category)) : l, n));
  const decorRow = row(decor, featuredIds, 8);
  const shown = new Set([...arrivals, ...decorRow].map((p) => p.id));
  const rows: Partial<Record<SectionId, Product[]>> = {
    sale: row(sale, layout.picks.sale, 8, asIs),
    new: arrivals,
    edits: row(women, layout.picks.edits, 8),
    bestsellers: bestsellers.slice(0, 8),
    decor: decorRow,
    more: row(all, layout.picks.more, 12, (l, n) => mixed([...l.filter((p) => !shown.has(p.id)), ...l.filter((p) => shown.has(p.id))], n)),
  };

  /** Blocks with enough in them to show. The rest stay out of sight until they fill up. */
  const ready: Record<SectionId, boolean> = {
    banners: slides.length > 0,
    tiles: tiles.length > 2,
    collections: doors.length > 0,
    sale: sale.length > 0,
    new: arrivals.length > 0,
    interests: interests.length > 1,
    edits: edits.length > 0,
    bestsellers: bestsellers.length >= 4,
    decor: decor.length > 0,
    more: (rows.more?.length ?? 0) >= 4,
    shipping: Boolean(home.shippingTitle.trim()),
  };
  const title = (id: SectionId) => layout.titles[id]?.trim() || SECTION_TITLES[id] || "";
  const sub = (id: SectionId) => layout.subs[id] ?? (id === "decor" ? content.sections.wallpapersSub : id === "bestsellers" ? "The pieces our customers order most." : "");

  return { slides, opensEmpty, allTiles, tiles, doors, interests, edits, pools, rows, ready, title, sub };
}
export type HomeData = ReturnType<typeof buildHome>;
