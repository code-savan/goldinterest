import { WordsManager } from "@/components/admin/words-manager";
import { COLLECTIONS } from "@/lib/collections";
import { buildHome } from "@/lib/home";
import { getSiteContent } from "@/lib/site-content";
import { getBestsellerIds, getProducts } from "@/lib/store";

export default async function AdminWordsPage() {
  const [c, products, best] = await Promise.all([getSiteContent(), getProducts(), getBestsellerIds()]);
  const h = buildHome(products, best, [], c);
  const shown = [...h.doors, ...h.interests, ...h.edits];
  const cards = Object.values(COLLECTIONS).map((k) => {
    const own = c.layout.cards[k.slug];
    return { slug: k.slug, title: own?.title || k.title, blurb: own?.blurb || k.blurb, image: shown.find((x) => x.slug === k.slug)?.image ?? "" };
  });
  return <WordsManager faq={c.faq} pages={c.pages} cards={cards} contact={c.contact} socials={c.socials} footer={c.footer} layout={c.layout} />;
}
