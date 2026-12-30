import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Breadcrumb } from "@/components/breadcrumb";
import { Catalog } from "@/components/catalog";
import { COLLECTIONS, EDITS, INTERESTS, productsIn } from "@/lib/collections";
import { sized } from "@/lib/product-utils";
import { typeTiles } from "@/lib/tiles";
import { getBestsellerIds, getProducts, getSettings } from "@/lib/store";
import { getSiteContent } from "@/lib/site-content";
import { BRAND } from "@/lib/visuals";

export const revalidate = 60;
type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => Object.keys(COLLECTIONS).map((slug) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const built = COLLECTIONS[slug];
  if (!built) return {};
  const own = (await getSiteContent()).layout.cards[slug];
  const c = { ...built, title: own?.title || built.title, blurb: own?.blurb || built.blurb };
  return c ? { title: `${c.title}`, description: c.blurb, alternates: { canonical: `/collections/${c.slug}` } } : {};
}

export default async function CollectionPage({ params }: Props) {
  const { slug } = await params;
  if (!COLLECTIONS[slug]) notFound();
  const [all, best, settings, content] = await Promise.all([getProducts(true), getBestsellerIds(), getSettings(), getSiteContent()]);
  const { cards } = content.layout;
  const info = { ...COLLECTIONS[slug], title: cards[slug]?.title || COLLECTIONS[slug].title, blurb: cards[slug]?.blurb || COLLECTIONS[slug].blurb };
  let items = productsIn(slug, all, best);
  if (!items.length) notFound();
  if (slug === "wall-art") {
    const rank = (id: string) => (settings.featuredIds.indexOf(id) + 1 || 999);
    items = [...items].sort((a, b) => rank(a.id) - rank(b.id));
  }

  const siblings = (slug === "women" || EDITS.some((e) => e === slug) ? EDITS : slug === "unisex" || INTERESTS.some((i) => i === slug) ? INTERESTS : []) as readonly string[];
  const tabs = siblings.filter((s) => productsIn(s, all).length);
  const parent = info.parent?.href ?? `/collections/${slug}`;
  const image = info.women ? cards[slug]?.image || BRAND[slug as "women"] : undefined;

  // The two main collections open with large picture buttons; the pages under them get a compact row.
  const doors = info.parent ? [] : tabs.map((t) => ({ slug: t, label: cards[t]?.title || COLLECTIONS[t].label, image: cards[t]?.image || (info.women ? BRAND[t as "getaway"] : productsIn(t, all)[0].images[1] ?? productsIn(t, all)[0].images[0]) }));
  const types = typeTiles(items, `/collections/${slug}`, slug === "wall-art" ? content.categories.images : {});

  return (
    <div className={info.women ? "theme-women" : ""}>
      <header className={info.women ? "bg-blush-soft text-cocoa" : ""}>
        <div className={`mx-auto max-w-[1440px] ${image ? "lg:grid lg:grid-cols-[1fr_38%]" : ""}`}>
          <div className={`px-4 sm:px-6 lg:px-8 pt-4 ${info.women ? "pb-5 lg:pb-12" : "pb-3 lg:pb-5"} flex flex-col`}>
            <Breadcrumb items={[{ label: "Home", href: "/" }, ...(info.parent ? [info.parent] : []), { label: info.title }]} />
            <div className={image ? "lg:my-auto lg:py-10" : ""}>
              <h1 className={`mt-3 leading-[1.08] text-balance ${info.women ? "font-editorial text-[30px] lg:text-[56px]" : "font-head font-semibold tracking-[-0.03em] text-[28px] lg:text-[46px]"}`}>{info.title}</h1>
              <p className={`mt-1.5 lg:mt-3 text-[14px] lg:text-[17px] leading-5 lg:leading-7 max-w-[52ch] ${info.women ? "text-[#6d524f]" : "text-muted"}`}>{info.blurb}</p>
            </div>
          </div>
          {image && <div className="h-[190px] lg:h-[380px] overflow-hidden bg-rose"><img src={image} alt="" className="w-full h-full object-cover object-[50%_22%]" /></div>}
        </div>
      </header>

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-3 lg:pt-6 pb-16 lg:pb-24">
        {doors.length > 1 && (
          <nav aria-label={info.women ? "Edits" : "Interests"} className={`grid gap-2 lg:gap-5 pt-1 pb-5 lg:pb-10 ${info.women ? "grid-cols-3" : "grid-cols-2 lg:grid-cols-4"}`}>
            {doors.map((d, i) => (
              <Link key={d.slug} href={`/collections/${d.slug}`} className={`group block rounded-lg overflow-hidden ${info.women ? "bg-rose text-cocoa" : ["bg-sky", "bg-sand", "bg-sage", "bg-blush-soft"][i % 4]}`}>
                <div className={`overflow-hidden ${info.women ? "aspect-[4/5] lg:aspect-[4/3]" : "aspect-[5/4]"}`}><img src={sized(d.image, 700)} alt="" className="w-full h-full object-cover object-[50%_25%] transition-transform duration-500 [@media(hover:hover)]:group-hover:scale-[1.03]" /></div>
                <span className={`block px-2.5 py-2.5 lg:px-5 lg:py-4 leading-tight ${info.women ? "font-editorial text-[15px] lg:text-[23px]" : "font-head font-bold text-[16px] lg:text-[19px] px-3.5"}`}>{info.women ? d.label.replace(/^The /, "") : d.label}</span>
              </Link>
            ))}
          </nav>
        )}
        {info.parent && tabs.length > 1 && (
          <nav aria-label="Collections" className="-mx-4 sm:-mx-6 lg:mx-0 px-4 sm:px-6 lg:px-0 flex gap-2 overflow-x-auto no-scrollbar pb-3 lg:pb-6">
            {[{ href: parent, label: "All", on: !info.parent }, ...tabs.map((t) => ({ href: `/collections/${t}`, label: cards[t]?.title || COLLECTIONS[t].label, on: t === slug }))].map((t) => (
              <Link key={t.href} href={t.href} aria-current={t.on ? "page" : undefined} className={`shrink-0 inline-flex items-center h-10 px-4 rounded-full text-[14px] font-medium border ${t.on ? "bg-charcoal text-white border-charcoal" : "border-[#D6CFC6] hover:border-charcoal"}`}>{t.label}</Link>
            ))}
          </nav>
        )}
        <Suspense><Catalog products={items} types={types} hideCollections={!["new-arrivals", "sale", "bestsellers"].includes(slug)} /></Suspense>
      </div>
    </div>
  );
}
