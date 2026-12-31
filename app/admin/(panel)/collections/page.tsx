import { CollectionsManager } from "@/components/admin/collections-manager";
import { COLLECTIONS, productsIn } from "@/lib/collections";
import { getSiteContent } from "@/lib/site-content";
import { getBestsellerIds, getStoredProducts } from "@/lib/store";
import { BRAND } from "@/lib/visuals";

export default async function AdminCollectionsPage({ searchParams }: { searchParams: Promise<{ open?: string }> }) {
  const [c, all, shown, best, q] = await Promise.all([getSiteContent(), getStoredProducts(false), getStoredProducts(), getBestsellerIds(), searchParams]);
  const live = new Set(shown.map((p) => p.id));
  const brand = BRAND as Record<string, string>;
  const cards = Object.values(COLLECTIONS).map((k) => {
    const own = c.layout.cards[k.slug];
    const first = productsIn(k.slug, shown, best)[0] ?? productsIn(k.slug, all, best)[0];
    return { slug: k.slug, title: own?.title || k.title, blurb: own?.blurb || k.blurb, image: brand[k.slug] ?? first?.images[0] ?? "" };
  });
  const autoLive = Object.fromEntries(["wall-art", "new-arrivals", "bestsellers", "sale"].map((s) => [s, productsIn(s, shown, best).length]));
  return <CollectionsManager initial={all.map((p) => ({ ...p, active: live.has(p.id) }))} cards={cards} layout={c.layout} autoLive={autoLive} start={q.open && q.open in COLLECTIONS ? q.open : null} />;
}
