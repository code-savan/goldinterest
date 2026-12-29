import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumb } from "@/components/breadcrumb";
import { COLLECTIONS, buildNav, productsIn } from "@/lib/collections";
import { getBestsellerIds, getProducts } from "@/lib/store";
import { sized } from "@/lib/product-utils";
import { BRAND } from "@/lib/visuals";

export const metadata: Metadata = {
  title: "About Us",
  description: "Gold Interest is a fashion and lifestyle brand established in 2024.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const [products, best] = await Promise.all([getProducts(), getBestsellerIds()]);
  const nav = buildNav(products, best);
  const decor = productsIn("wall-art", products)[0];
  const women = nav.fashion.some((g) => g.women);
  const areas = [
    ...(nav.fashion.some((g) => !g.women) ? [{ ...COLLECTIONS.unisex, image: BRAND.unisex as string }] : []),
    ...(women ? [{ ...COLLECTIONS.women, image: BRAND.women as string }] : []),
    ...(decor ? [{ ...COLLECTIONS["wall-art"], image: sized(decor.images[0], 900) }] : []),
  ];
  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-20 pt-4 sm:px-6 lg:px-10">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "About Us" }]} />
      <div className="mt-6 grid items-end gap-8 lg:grid-cols-2 lg:gap-16">
        <h1 className="font-head text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">Wear it, hang it, live with it.</h1>
        <div className="max-w-xl space-y-4 text-base leading-7 text-charcoal">
          <p>Gold Interest is a fashion and lifestyle brand established in 2024. We make graphic clothing, wall art and pieces for the home, all built around the things people are actually into: a film they grew up on, an animal they love, a slow weekend somewhere warm.</p>
          <p>Our clothing and prints are made after you order them. That takes a few days longer, and it means we do not make pieces nobody asked for.</p>
        </div>
      </div>
      <div className={`mt-12 grid gap-4 sm:grid-cols-2 ${areas.length > 2 ? "lg:grid-cols-3" : ""}`}>
        {areas.map((a) => (
          <Link key={a.slug} href={`/collections/${a.slug}`} className="group block">
            <div className="aspect-[4/5] overflow-hidden bg-stone">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={a.image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
            </div>
            <h2 className="mt-4 font-head text-lg font-semibold">{a.title}</h2>
            <p className="mt-1 max-w-sm text-sm leading-6 text-muted">{a.blurb}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
