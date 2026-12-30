import type { Category, Product } from "@/lib/products";
import { productsIn } from "@/lib/collections";

/** Small picture shortcuts ("T-Shirts", "Anime") built from whatever is on sale right now. */
export type Tile = { id: string; label: string; image: string; href: string };

export const TYPE_LABEL: Record<Category, string> = {
  "tee-shirts": "T-Shirts", hoodies: "Hoodies", sweatshirts: "Sweatshirts", "tank-tops": "Tank Tops", "tote-bags": "Tote Bags",
  "wallpaper-packs": "Wallpapers", "printable-posters": "Posters", "frame-wall-art": "Framed Art",
} as Record<Category, string>;
export const TYPE_ORDER = Object.keys(TYPE_LABEL) as Category[];

/** One tile per product type in the list, in a fixed order. */
export function typeTiles(list: Product[], base: string, custom: Record<string, string> = {}): Tile[] {
  return TYPE_ORDER.flatMap((t) => {
    const p = list.find((x) => x.category === t);
    return p ? [{ id: t, label: TYPE_LABEL[t], image: custom[t] || p.images[0], href: `${base}?type=${t}` }] : [];
  });
}

/** The product whose photo fronts a collection: prefers one no other tile already uses. */
export function coverFor(slug: string, all: Product[], used: Set<string>): string | undefined {
  const items = productsIn(slug, all);
  const image = items.map((p) => p.images[0]).find((i) => i && !used.has(i)) ?? items[0]?.images[0];
  if (image) used.add(image);
  return image;
}
