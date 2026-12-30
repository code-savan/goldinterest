import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { HeroSlider } from "@/components/hero-slider";
import { ProductCard } from "@/components/product-card";
import { ProductRow, SectionHead } from "@/components/product-row";
import { TileRow } from "@/components/tile-row";
import { buildHome } from "@/lib/home";
import { sized } from "@/lib/product-utils";
import { getSiteContent, type SectionId } from "@/lib/site-content";
import { getBestsellerIds, getProducts, getSettings } from "@/lib/store";

export const revalidate = 60;

const WRAP = "mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8";
const GAP = "pt-9 lg:pt-20";
const ZOOM = "w-full h-full object-cover transition-transform duration-500 [@media(hover:hover)]:group-hover:scale-[1.03]";

export default async function Home() {
  const [all, best, s, content] = await Promise.all([getProducts(true), getBestsellerIds(), getSettings(), getSiteContent()]);
  const h = buildHome(all, best, s.featuredIds, content);
  const { layout } = content;
  const show = layout.order.filter((id) => h.ready[id] && !layout.hidden.includes(id));

  const productRow = (id: SectionId, href: string) => (
    <section className={`${WRAP} ${GAP}`}>
      <SectionHead title={id === "sale" ? <span className="text-sale">{h.title(id)}</span> : h.title(id)} href={href}>{h.sub(id)}</SectionHead>
      <ProductRow products={h.rows[id] ?? []} />
    </section>
  );

  const blocks: Record<SectionId, () => ReactNode> = {
    banners: () => <HeroSlider slides={h.slides} />,
    tiles: () => <div className="pt-5 lg:pt-10"><TileRow tiles={h.tiles} label="Shop by category" /></div>,
    collections: () => (
      <section className={`${WRAP} pt-7 lg:pt-14`} aria-label="Collections">
        <div className={`grid gap-2.5 lg:gap-5 ${h.doors.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
          {h.doors.map((d) => <CollectionCard key={d.slug} href={`/collections/${d.slug}`} image={d.image} title={d.title} women={d.slug === "women"} />)}
        </div>
      </section>
    ),
    sale: () => productRow("sale", "/collections/sale"),
    new: () => productRow("new", "/collections/new-arrivals"),
    interests: () => (
      <section className={`${WRAP} ${GAP}`}>
        <SectionHead title={h.title("interests")} href="/collections/unisex" cta="All unisex">{h.sub("interests")}</SectionHead>
        <div className={`mt-4 lg:mt-7 grid grid-cols-2 gap-2.5 lg:gap-5 ${h.interests.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
          {h.interests.map((c, i) => <InterestCard key={c.slug} href={`/collections/${c.slug}`} title={c.title} image={c.image} i={i} />)}
        </div>
      </section>
    ),
    edits: () => (
      <section className="mt-10 lg:mt-20 bg-blush-soft text-cocoa">
        <div className={`${WRAP} py-8 lg:py-16`}>
          <div className="flex items-end justify-between gap-6">
            <h2 className="font-editorial text-[26px] lg:text-[42px] leading-tight">{h.title("edits")}</h2>
            <Link href="/collections/women" className="shrink-0 inline-flex items-center min-h-11 text-[14px] font-medium underline underline-offset-4">All women’s</Link>
          </div>
          <div className="mt-4 lg:mt-8 -mx-4 sm:mx-0 px-4 sm:px-0 scroll-px-4 flex sm:grid sm:grid-cols-3 gap-2.5 sm:gap-4 lg:gap-6 overflow-x-auto snap-x snap-mandatory no-scrollbar">
            {h.edits.map((e) => (
              <Link key={e.slug} href={`/collections/${e.slug}`} className="group block w-[64%] sm:w-auto shrink-0 snap-start">
                <div className="aspect-[4/5] overflow-hidden rounded-lg bg-rose"><img src={e.image} alt="" loading="lazy" decoding="async" className={ZOOM} /></div>
                <h3 className="mt-3 font-editorial text-[20px] lg:text-[26px] leading-tight group-hover:underline underline-offset-4">{e.title}</h3>
                <p className="mt-1 text-[14px] leading-5 text-[#6d524f]">{e.blurb}</p>
              </Link>
            ))}
          </div>
          {!!h.rows.edits?.length && <ProductRow products={h.rows.edits} />}
        </div>
      </section>
    ),
    bestsellers: () => productRow("bestsellers", "/collections/bestsellers"),
    decor: () => productRow("decor", "/collections/wall-art"),
    more: () => (
      <section className={`${WRAP} ${GAP}`}>
        <SectionHead title={h.title("more")} href="/shop">{h.sub("more")}</SectionHead>
        <div className="mt-4 lg:mt-7 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-x-2.5 gap-y-5 lg:gap-x-4 lg:gap-y-9">
          {h.rows.more?.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
        <Link href="/shop" className="mt-8 mx-auto flex w-full sm:w-fit items-center justify-center h-12 px-10 rounded-full border border-charcoal text-[15px] font-medium hover:bg-charcoal hover:text-white transition-colors">See everything</Link>
      </section>
    ),
    shipping: () => (
      <section className="mt-12 lg:mt-24 bg-charcoal text-white">
        <div className={`${WRAP} py-9 lg:py-14 flex flex-col lg:flex-row lg:items-center justify-between gap-5`}>
          <div>
            <h2 className="font-head font-semibold text-[23px] lg:text-[34px] leading-tight tracking-[-0.02em]">{content.home.shippingTitle}</h2>
            <p className="mt-1.5 text-[15px] leading-6 text-white/80">{content.home.shippingText}</p>
          </div>
          <Link href="/shipping" className="self-start lg:self-auto inline-flex items-center h-12 px-7 rounded-full border border-white/50 text-[15px] font-medium hover:border-white">Delivery times</Link>
        </div>
      </section>
    ),
  };

  return (
    <div className={show.at(-1) === "shipping" ? "" : "pb-12 lg:pb-24"}>
      {!show.includes("banners") && <h1 className="sr-only">Gold Interest</h1>}
      {show.map((id) => <Fragment key={id}>{blocks[id]()}</Fragment>)}
    </div>
  );
}

const TINTS = ["bg-sky", "bg-sand", "bg-sage", "bg-blush-soft"];

function InterestCard({ href, title, image, i }: { href: string; title: string; image: string; i: number }) {
  return (
    <Link href={href} className={`group block rounded-lg overflow-hidden ${TINTS[i % 4]}`}>
      <div className="aspect-[5/4] lg:aspect-square overflow-hidden"><img src={sized(image, 700)} alt="" loading="lazy" decoding="async" className={ZOOM} /></div>
      <h3 className="px-3.5 py-3 lg:px-5 lg:py-4 font-head font-bold text-[16px] lg:text-[19px]">{title}</h3>
    </Link>
  );
}

function CollectionCard({ href, image, title, women }: { href: string; image: string; title: string; women?: boolean }) {
  return (
    <Link href={href} className={`group block rounded-lg overflow-hidden ${women ? "bg-rose text-cocoa" : "bg-sage"}`}>
      <div className="aspect-[4/5] lg:aspect-[5/4] overflow-hidden"><img src={image} alt="" loading="lazy" decoding="async" className={`${ZOOM} object-[50%_20%]`} /></div>
      <h2 className={`flex items-center justify-between px-3.5 py-3 lg:px-6 lg:py-5 text-[20px] lg:text-[28px] leading-tight ${women ? "font-editorial" : "font-head font-bold tracking-[-0.02em]"}`}>{title}<span aria-hidden className="font-sans text-[18px]">→</span></h2>
    </Link>
  );
}
