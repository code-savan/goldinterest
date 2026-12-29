import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { ProductDetailClient } from "@/components/product-detail-client";
import { ProductReviews } from "@/components/product-reviews";
import { ProductRow, SectionHead } from "@/components/product-row";
import { COLLECTIONS, DECOR, EDITS, INTERESTS, isWomens } from "@/lib/collections";
import { categoryLabels, products as staticProducts, type Product } from "@/lib/products";
import { getProductBySlug, getProducts } from "@/lib/store";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const all = await getProducts(false);
  return (all.length ? all : staticProducts).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProductBySlug((await params).slug);
  if (!p) return {};
  return { title: `${p.name}`, description: p.description, alternates: { canonical: `/product/${p.slug}` }, openGraph: { title: p.name, description: p.description, images: p.images.slice(0, 1) } };
}

/** Same edit or interest first, then same type, then same side of the store. */
function relatedTo(p: Product, all: Product[]) {
  const narrow: string[] = (p.collections ?? []).filter((c) => c !== "unisex" && c !== "women");
  const score = (o: Product) =>
    (o.collections ?? []).filter((c) => narrow.includes(c)).length * 4 + (isWomens(o) === isWomens(p) ? 2 : 0) + (o.category === p.category ? 1 : 0) + (DECOR.includes(o.category) === DECOR.includes(p.category) ? 8 : 0);
  return all.filter((o) => o.id !== p.id).sort((a, b) => score(b) - score(a)).slice(0, 4);
}

export default async function ProductPage({ params }: Props) {
  const product = await getProductBySlug((await params).slug);
  if (!product) notFound();
  const related = relatedTo(product, await getProducts(true));
  const home = DECOR.includes(product.category)
    ? "wall-art"
    : [...INTERESTS, ...EDITS].find((c) => product.collections?.includes(c)) ?? (isWomens(product) ? "women" : product.collections?.includes("unisex") ? "unisex" : undefined);
  const info = home ? COLLECTIONS[home] : undefined;

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-3 lg:pt-5 pb-16 lg:pb-24">
      <Breadcrumb items={[{ label: "Home", href: "/" }, ...(info?.parent ? [info.parent] : []), info ? { label: info.label, href: `/collections/${info.slug}` } : { label: categoryLabels[product.category], href: `/shop?type=${product.category}` }, { label: product.name }]} />
      <ProductDetailClient key={product.id} product={product} />
      {related.length > 0 && (
        <section className="mt-16 lg:mt-24">
          <SectionHead title="You may also like" href={info ? `/collections/${info.slug}` : "/shop"} />
          <ProductRow products={related} />
        </section>
      )}
      <ProductReviews productId={product.id} productName={product.name} />
    </div>
  );
}
