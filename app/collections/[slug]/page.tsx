import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Breadcrumb } from "@/components/breadcrumb";
import { Catalog } from "@/components/catalog";
import { COLLECTIONS, EDITS, INTERESTS, productsIn } from "@/lib/collections";
import { getBestsellerIds, getProducts, getSettings } from "@/lib/store";
import { BRAND } from "@/lib/visuals";

export const revalidate = 60;
type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => Object.keys(COLLECTIONS).map((slug) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = COLLECTIONS[(await params).slug];
  return c ? { title: `${c.title}`, description: c.blurb, alternates: { canonical: `/collections/${c.slug}` } } : {};
}

export default async function CollectionPage({ params }: Props) {
  const { slug } = await params;
  const info = COLLECTIONS[slug];
  if (!info) notFound();
  const [all, best, settings] = await Promise.all([getProducts(true), getBestsellerIds(), getSettings()]);
  let items = productsIn(slug, all, best);
  if (!items.length) notFound();
  if (slug === "wall-art") {
    const rank = (id: string) => (settings.featuredIds.indexOf(id) + 1 || 999);
    items = [...items].sort((a, b) => rank(a.id) - rank(b.id));
  }

  const siblings = (slug === "women" || EDITS.some((e) => e === slug) ? EDITS : slug === "unisex" || INTERESTS.some((i) => i === slug) ? INTERESTS : []) as readonly string[];
  const tabs = siblings.filter((s) => productsIn(s, all).length);
  const parent = info.parent?.href ?? `/collections/${slug}`;
  const image = info.women ? BRAND[slug as "women"] : undefined;

  return (
    <div className={info.women ? "theme-women" : ""}>
      <header className={info.women ? "bg-ivory text-cocoa" : ""}>
        <div className={`mx-auto max-w-[1440px] ${image ? "lg:grid lg:grid-cols-[1fr_38%]" : ""}`}>
          <div className={`px-4 sm:px-6 lg:px-8 pt-4 ${info.women ? "pb-8 lg:pb-12" : "pb-5"} flex flex-col`}>
            <Breadcrumb items={[{ label: "Home", href: "/" }, ...(info.parent ? [info.parent] : []), { label: info.title }]} />
            <div className={image ? "lg:my-auto lg:py-10" : ""}>
              <h1 className={`mt-3 leading-[1.08] text-balance ${info.women ? "font-editorial text-[36px] lg:text-[60px]" : "font-head font-semibold tracking-[-0.03em] text-[32px] lg:text-[48px]"}`}>{info.title}</h1>
              <p className={`mt-3 text-[15px] lg:text-[17px] leading-6 lg:leading-7 max-w-[52ch] ${info.women ? "text-[#6d524f]" : "text-muted"}`}>{info.blurb}</p>
            </div>
          </div>
          {image && <div className="h-[260px] lg:h-[400px] overflow-hidden bg-rose"><img src={image} alt="" className="w-full h-full object-cover object-[50%_22%]" /></div>}
        </div>
      </header>

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-3 lg:pt-6 pb-16 lg:pb-24">
        {tabs.length > 1 && (
          <nav aria-label="Collections" className="-mx-4 sm:-mx-6 lg:mx-0 px-4 sm:px-6 lg:px-0 flex gap-2 overflow-x-auto no-scrollbar pb-3 lg:pb-6">
            {[{ href: parent, label: "All", on: !info.parent }, ...tabs.map((t) => ({ href: `/collections/${t}`, label: COLLECTIONS[t].label, on: t === slug }))].map((t) => (
              <Link key={t.href} href={t.href} aria-current={t.on ? "page" : undefined} className={`shrink-0 inline-flex items-center h-11 px-5 text-[14px] font-medium border ${t.on ? "bg-charcoal text-white border-charcoal" : "border-[#D6CFC6] hover:border-charcoal"}`}>{t.label}</Link>
            ))}
          </nav>
        )}
        <Suspense><Catalog products={items} hideCollections={!["new-arrivals", "sale", "bestsellers"].includes(slug)} /></Suspense>
      </div>
    </div>
  );
}
