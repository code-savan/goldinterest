import Link from "next/link";
import { HeroSlider } from "@/components/hero-slider";
import { ProductCard } from "@/components/product-card";
import { ProductRow, SectionHead } from "@/components/product-row";
import { TileRow } from "@/components/tile-row";
import { COLLECTIONS, DECOR, EDITS, FASHION, INTERESTS, productsIn } from "@/lib/collections";
import { sized } from "@/lib/product-utils";
import type { Product } from "@/lib/products";
import { getSiteContent } from "@/lib/site-content";
import { getBestsellerIds, getProducts, getSettings } from "@/lib/store";
import { coverFor, typeTiles, type Tile } from "@/lib/tiles";
import { BRAND } from "@/lib/visuals";

export const revalidate = 60;

/** Rows take turns between product types, so one drop never fills the row. */
function mixed(list: Product[], n: number) {
  const groups = new Map<string, Product[]>();
  for (const p of list) groups.set(p.category, [...(groups.get(p.category) ?? []), p]);
  const out: Product[] = [];
  for (let i = 0; out.length < n && [...groups.values()].some((g) => g[i]); i++) for (const g of groups.values()) if (g[i] && out.length < n) out.push(g[i]);
  return out;
}

const WRAP = "mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8";
const GAP = "pt-9 lg:pt-20";
const ZOOM = "w-full h-full object-cover transition-transform duration-500 [@media(hover:hover)]:group-hover:scale-[1.03]";

export default async function Home() {
  const [all, best, s, content] = await Promise.all([getProducts(true), getBestsellerIds(), getSettings(), getSiteContent()]);
  const inC = (slug: string) => productsIn(slug, all, best);
  const unisex = inC("unisex"), women = inC("women"), decor = inC("wall-art"), bestsellers = inC("bestsellers"), sale = inC("sale");
  const fashion = all.filter((p) => FASHION.includes(p.category));
  const fashionNew = inC("new-arrivals").filter((p) => FASHION.includes(p.category));
  const arrivals = mixed(fashionNew.length >= 8 ? fashionNew : inC("new-arrivals"), 8);

  // The owner's banners, minus any that lead to an empty collection.
  const slides = content.home.slides.filter((x) => {
    const slug = /^\/collections\/([\w-]+)/.exec(x.href)?.[1];
    return x.active && x.image && x.title && (!slug || !(slug in COLLECTIONS) || inC(slug).length > 0);
  });

  const used = new Set<string>();
  const tile = (slug: string): Tile[] => { const image = coverFor(slug, all, used); return image ? [{ id: slug, label: COLLECTIONS[slug].label.replace(/^The | Edit$/g, ""), image, href: `/collections/${slug}` }] : []; };
  const clothes = typeTiles(fashion, "/shop"), art = typeTiles(decor, "/collections/wall-art", content.categories.images);
  const tiles = [...clothes, ...INTERESTS.flatMap(tile), ...EDITS.flatMap(tile), ...art];

  const interests = INTERESTS.flatMap((i) => { const items = inC(i); return items.length ? [{ info: COLLECTIONS[i], image: items[0].images[1] ?? items[0].images[0] }] : []; });
  const edits = EDITS.filter((e) => inC(e).length);
  const featured = s.featuredIds.map((id) => decor.find((p) => p.id === id)).filter((p): p is Product => Boolean(p));
  const decorPicks = mixed([...featured, ...decor.filter((p) => !featured.includes(p))], 8);
  const shownAlready = new Set([...arrivals, ...decorPicks].map((p) => p.id));
  const more = mixed([...all.filter((p) => !shownAlready.has(p.id)), ...all.filter((p) => shownAlready.has(p.id))], 12);

  return (
    <div>
      {slides.length > 0 ? <HeroSlider slides={slides} /> : <h1 className="sr-only">Gold Interest</h1>}

      {tiles.length > 2 && <div className="pt-5 lg:pt-10"><TileRow tiles={tiles} label="Shop by category" /></div>}

      {(unisex.length > 0 || women.length > 0) && (
        <section className={`${WRAP} pt-7 lg:pt-14`} aria-label="Collections">
          <div className={`grid gap-2.5 lg:gap-5 ${unisex.length && women.length ? "grid-cols-2" : "grid-cols-1"}`}>
            {unisex.length > 0 && <CollectionCard href="/collections/unisex" image={BRAND.unisex} title="Unisex" />}
            {women.length > 0 && <CollectionCard href="/collections/women" image={BRAND.women} title="Women’s" women />}
          </div>
        </section>
      )}

      {sale.length > 0 && (
        <section className={`${WRAP} ${GAP}`}>
          <SectionHead title={<span className="text-sale">On sale now</span>} href="/collections/sale" />
          <ProductRow products={sale.slice(0, 8)} />
        </section>
      )}

      {arrivals.length > 0 && (
        <section className={`${WRAP} ${GAP}`}>
          <SectionHead title="New arrivals" href="/collections/new-arrivals" />
          <ProductRow products={arrivals} />
        </section>
      )}

      {interests.length > 1 && (
        <section className={`${WRAP} ${GAP}`}>
          <SectionHead title="What are you into?" href="/collections/unisex" cta="All unisex" />
          <div className={`mt-4 lg:mt-7 grid grid-cols-2 gap-2.5 lg:gap-5 ${interests.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
            {interests.map(({ info, image }, i) => <InterestCard key={info.slug} href={`/collections/${info.slug}`} title={info.label} image={image} i={i} />)}
          </div>
        </section>
      )}

      {edits.length > 0 && (
        <section className="mt-10 lg:mt-20 bg-blush-soft text-cocoa">
          <div className={`${WRAP} py-8 lg:py-16`}>
            <div className="flex items-end justify-between gap-6">
              <h2 className="font-editorial text-[26px] lg:text-[42px] leading-tight">Women’s edits</h2>
              <Link href="/collections/women" className="shrink-0 inline-flex items-center min-h-11 text-[14px] font-medium underline underline-offset-4">All women’s</Link>
            </div>
            <div className="mt-4 lg:mt-8 -mx-4 sm:mx-0 px-4 sm:px-0 scroll-px-4 flex sm:grid sm:grid-cols-3 gap-2.5 sm:gap-4 lg:gap-6 overflow-x-auto snap-x snap-mandatory no-scrollbar">
              {edits.map((e) => (
                <Link key={e} href={`/collections/${e}`} className="group block w-[64%] sm:w-auto shrink-0 snap-start">
                  <div className="aspect-[4/5] overflow-hidden rounded-lg bg-rose"><img src={BRAND[e]} alt="" loading="lazy" decoding="async" className={ZOOM} /></div>
                  <h3 className="mt-3 font-editorial text-[20px] lg:text-[26px] leading-tight group-hover:underline underline-offset-4">{COLLECTIONS[e].title}</h3>
                  <p className="mt-1 text-[14px] leading-5 text-[#6d524f]">{COLLECTIONS[e].blurb}</p>
                </Link>
              ))}
            </div>
            {women.length > 0 && <ProductRow products={mixed(women, 8)} />}
          </div>
        </section>
      )}

      {bestsellers.length >= 4 && (
        <section className={`${WRAP} ${GAP}`}>
          <SectionHead title="Bestsellers" href="/collections/bestsellers">The pieces our customers order most.</SectionHead>
          <ProductRow products={bestsellers.slice(0, 8)} />
        </section>
      )}

      {decor.length > 0 && (
        <section className={`${WRAP} ${GAP}`}>
          <SectionHead title="Wall art & home décor" href="/collections/wall-art">{content.sections.wallpapersSub}</SectionHead>
          <ProductRow products={decorPicks} />
        </section>
      )}

      {more.length >= 4 && (
        <section className={`${WRAP} ${GAP}`}>
          <SectionHead title="More to explore" href="/shop" />
          <div className="mt-4 lg:mt-7 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-x-2.5 gap-y-5 lg:gap-x-4 lg:gap-y-9">
            {more.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
          <Link href="/shop" className="mt-8 mx-auto flex w-full sm:w-fit items-center justify-center h-12 px-10 rounded-full border border-charcoal text-[15px] font-medium hover:bg-charcoal hover:text-white transition-colors">See everything</Link>
        </section>
      )}

      <section className="mt-12 lg:mt-24 bg-charcoal text-white">
        <div className={`${WRAP} py-9 lg:py-14 flex flex-col lg:flex-row lg:items-center justify-between gap-5`}>
          <div>
            <h2 className="font-head font-semibold text-[23px] lg:text-[34px] leading-tight tracking-[-0.02em]">{content.home.shippingTitle}</h2>
            <p className="mt-1.5 text-[15px] leading-6 text-white/80">{content.home.shippingText}</p>
          </div>
          <Link href="/shipping" className="self-start lg:self-auto inline-flex items-center h-12 px-7 rounded-full border border-white/50 text-[15px] font-medium hover:border-white">Delivery times</Link>
        </div>
      </section>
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
