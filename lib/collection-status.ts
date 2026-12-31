import { COLLECTIONS, EDITS, INTERESTS } from "@/lib/collections";

type Item = { active: boolean; collections?: string[] };

/** The collections an owner fills by choosing products, each group under its main collection. */
export const OWNER_COLLECTIONS = ["unisex", ...INTERESTS, "women", ...EDITS] as const;

/** How many of a collection's products shoppers can see. With none, the shop leaves the collection out. */
export function countIn(slug: string, items: Item[]) {
  const mine = items.filter((p) => p.collections?.includes(slug));
  const live = mine.filter((p) => p.active).length;
  return { live, hidden: mine.length - live };
}

export const listWords = (l: string[]) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} and ${l.at(-1)}`);

/** Main collections and interests that have products ready but none in the shop. */
export const readyButHidden = (items: Item[]) =>
  ["women", "unisex", ...INTERESTS].filter((s) => { const c = countIn(s, items); return !c.live && c.hidden > 0; }).map((s) => COLLECTIONS[s].label);
