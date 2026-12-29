import Link from "next/link";
import { HeroSlider, type Slide } from "@/components/hero-slider";
import { ProductRow, SectionHead } from "@/components/product-row";
import { COLLECTIONS, DECOR, EDITS, FASHION, INTERESTS, productsIn } from "@/lib/collections";
import { sized } from "@/lib/product-utils";
import { categories, type Product } from "@/lib/products";
import { getSiteContent } from "@/lib/site-content";
import { getBestsellerIds, getProducts, getSettings } from "@/lib/store";
import { BRAND } from "@/lib/visuals";

export const revalidate = 60;

/** New arrivals on the homepage take turns between product types, so one drop never fills the row. */
function mixed(list: Product[], n: number) {
  const groups = new Map<string, Product[]>();
  for (const p of list) groups.set(p.category, [...(groups.get(p.category) ?? []), p]);
  const out: Product[] = [];
  for (let i = 0; out.length < n && [...groups.values()].some((g) => g[i]); i++) for (const g of groups.values()) if (g[i] && out.length < n) out.push(g[i]);
  return out;
}

const WRAP = "mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8";

export default async function Home() {
  const [all, best, s, content] = await Promise.all([getProducts(true), getBestsellerIds(), getSettings(), getSiteContent()]);
  const inC = (slug: string) => productsIn(slug, all, best);
  const unisex = inC("unisex"), women = inC("women"), decor = inC("wall-art"), bestsellers = inC("bestsellers");
  const fashionNew = inC("new-arrivals").filter((p) => FASHION.includes(p.category));
  const arrivals = mixed(fashionNew.length >= 8 ? fashionNew : inC("new-arrivals"), 8);
  const interests = INTERESTS.map((i) => ({ info: COLLECTIONS[i], items: inC(i) })).filter((x) => x.items.length);
  const edits = EDITS.filter((e) => inC(e).length);
  const featured = s.featuredIds.map((id) => decor.find((p) => p.id === id)).filter((p): p is Product => Boolean(p));
  const decorPicks = mixed([...featured, ...decor.filter((p) => !featured.includes(p))], 4);
  const decorTypes = categories.filter((c) => DECOR.includes(c.id) && decor.some((p) => p.category === c.id));
  const sec = content.sections;

  const slides: Slide[] = [
    ...(unisex.length ? [{ title: "Wear what you love", text: "Original graphics across anime, concept art, animals and gaming, on tees, hoodies and sweatshirts.", cta: "Shop Unisex", href: "/collections/unisex", image: BRAND.heroUnisex, focus: "78% 30%" }] : []),
    ...(women.length ? [{ title: "The Women’s Collection", text: "Relaxed shapes and soft colour for getaways, good mornings and days off.", cta: "Shop Women’s", href: "/collections/women", image: BRAND.heroWomen, women: true, focus: "80% 30%" }] : []),
    { title: "New arrivals", text: "The latest pieces to join the store, all in one place.", cta: "Shop new arrivals", href: "/collections/new-arrivals", image: BRAND.heroNew, focus: "78% 30%" },
    ...(decor.length ? [{ title: `${s.heroTitleTop} ${s.heroTitleAccent} ${s.heroTitleBottom}`, text: "Wallpapers, printable posters and framed wall art for the rooms you live in.", cta: "Shop wall art and décor", href: "/collections/wall-art", image: s.heroImage }] : []),
  ];

  return (
    <div>
      <HeroSlider slides={slides} />

      {(unisex.length > 0 || women.length > 0) && (
        <section className={`${WRAP} pt-14 lg:pt-20`}>
          <SectionHead title="Shop by collection" />
          <div className="mt-6 lg:mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3 lg:gap-5">
            {unisex.length > 0 && <CollectionCard href="/collections/unisex" image={BRAND.unisex} title="Unisex Collection" text={COLLECTIONS.unisex.blurb} />}
            {women.length > 0 && <CollectionCard href="/collections/women" image={BRAND.women} title="Women’s Collection" text={COLLECTIONS.women.blurb} women />}
          </div>
        </section>
      )}

      {arrivals.length > 0 && (
        <section className={`${WRAP} pt-14 lg:pt-24`}>
          <SectionHead title="New arrivals" href="/collections/new-arrivals" />
          <ProductRow products={arrivals} />
        </section>
      )}

      {bestsellers.length >= 4 && (
        <section className={`${WRAP} pt-14 lg:pt-24`}>
          <SectionHead title="Bestsellers" href="/collections/bestsellers">The pieces our customers order most.</SectionHead>
          <ProductRow products={bestsellers.slice(0, 4)} />
        </section>
      )}

      {interests.length > 1 && (
        <section className={`${WRAP} pt-14 lg:pt-24`}>
          <SectionHead title="Shop by interest" href="/collections/unisex" cta="All unisex" />
          <div className={`mt-6 lg:mt-8 grid grid-cols-2 gap-3 lg:gap-5 ${interests.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
            {interests.map(({ info, items }) => (
              <Link key={info.slug} href={`/collections/${info.slug}`} className="group block">
                <div className="aspect-square overflow-hidden bg-stone"><img src={sized(items[0].images[1] ?? items[0].images[0], 700)} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover transition-transform duration-500 [@media(hover:hover)]:group-hover:scale-[1.03]" /></div>
                <h3 className="mt-3 font-head font-semibold text-[17px] lg:text-[19px] group-hover:underline underline-offset-4">{info.label}</h3>
              </Link>
            ))}
          </div>
        </section>
      )}

      {edits.length > 0 && (
        <section className="mt-14 lg:mt-24 bg-ivory text-cocoa">
          <div className={`${WRAP} py-14 lg:py-20`}>
            <h2 className="font-editorial text-[30px] lg:text-[44px] leading-tight">Three edits, one easy wardrobe</h2>
            <div className="mt-7 lg:mt-10 grid sm:grid-cols-3 gap-8 sm:gap-4 lg:gap-6">
              {edits.map((e) => (
                <Link key={e} href={`/collections/${e}`} className="group block">
                  <div className="aspect-[4/5] overflow-hidden bg-rose"><img src={BRAND[e]} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover transition-transform duration-500 [@media(hover:hover)]:group-hover:scale-[1.03]" /></div>
                  <h3 className="mt-4 font-editorial text-[22px] lg:text-[26px] leading-tight group-hover:underline underline-offset-4">{COLLECTIONS[e].title}</h3>
                  <p className="mt-1.5 text-[15px] leading-6 text-[#6d524f]">{COLLECTIONS[e].blurb}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {decor.length > 0 && (
        <section className={`${WRAP} pt-14 lg:pt-24`}>
          <SectionHead title="Wall art & home décor" href="/collections/wall-art">{sec.wallpapersSub}</SectionHead>
          <div className="mt-6 grid grid-cols-3 gap-3 lg:gap-5">
            {decorTypes.map((c) => (
              <Link key={c.id} href={`/collections/wall-art?type=${c.id}`} className="group block">
                <div className="aspect-square sm:aspect-[4/3] overflow-hidden bg-stone"><img src={sized(content.categories.images[c.id] ?? c.image, 700)} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover transition-transform duration-500 [@media(hover:hover)]:group-hover:scale-[1.03]" /></div>
                <h3 className="mt-3 font-head font-semibold text-[14px] sm:text-[17px] leading-tight group-hover:underline underline-offset-4">{DECOR_LABEL[c.id] ?? c.id}</h3>
              </Link>
            ))}
          </div>
          <ProductRow products={decorPicks} />
        </section>
      )}

      <section className="mt-16 lg:mt-24 bg-charcoal text-white">
        <div className={`${WRAP} py-12 lg:py-16 flex flex-col lg:flex-row lg:items-center justify-between gap-7`}>
          <div>
            <h2 className="font-head font-semibold text-[26px] lg:text-[36px] leading-tight tracking-[-0.02em]">Free shipping on every order</h2>
            <p className="mt-2 text-[15px] leading-6 text-[#D9D2CA]">To the United States, Spain and the rest of the world. No minimum.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/collections/new-arrivals" className="inline-flex items-center h-12 px-7 bg-white text-ink text-[15px] font-medium hover:bg-[#E8E4DE]">Shop new arrivals</Link>
            <Link href="/shipping" className="inline-flex items-center h-12 px-7 border border-white/40 text-[15px] font-medium hover:border-white">Delivery times</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

const DECOR_LABEL: Record<string, string> = { "wallpaper-packs": "Wallpapers", "printable-posters": "Printable Posters", "frame-wall-art": "Framed Wall Art" };

function CollectionCard({ href, image, title, text, women }: { href: string; image: string; title: string; text: string; women?: boolean }) {
  return (
    <Link href={href} className={`group block ${women ? "bg-ivory text-cocoa" : "bg-[#E8E4DE]"}`}>
      <div className="aspect-[4/5] lg:aspect-[1/1] overflow-hidden"><img src={image} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover object-[50%_20%] transition-transform duration-500 [@media(hover:hover)]:group-hover:scale-[1.02]" /></div>
      <div className="p-5 lg:p-7">
        <h3 className={`text-[24px] lg:text-[30px] leading-tight ${women ? "font-editorial" : "font-head font-semibold tracking-[-0.02em]"}`}>{title}</h3>
        <p className="mt-2 text-[15px] leading-6 opacity-80 max-w-[44ch]">{text}</p>
        <span className="mt-4 inline-block text-[15px] font-medium underline underline-offset-4">Shop {women ? "Women’s" : "Unisex"}</span>
      </div>
    </Link>
  );
}
