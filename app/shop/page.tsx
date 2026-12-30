import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Catalog } from "@/components/catalog";
import { categories } from "@/lib/products";
import { typeTiles } from "@/lib/tiles";
import { getProducts } from "@/lib/store";

export const metadata: Metadata = { title: "All products", description: "Every graphic tee, hoodie, sweatshirt, tote, wallpaper, poster and framed print in the Gold Interest store.", alternates: { canonical: "/shop" } };

export default async function ShopPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  // Links from the previous site used ?category=
  if (category) redirect(categories.some((c) => c.id === category) ? `/shop?type=${category}` : "/shop");
  const products = await getProducts(true);
  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-5 pb-16 lg:pb-24">
      <h1 className="font-head font-semibold tracking-[-0.03em] text-[28px] lg:text-[48px] leading-[1.08] pb-5">All products</h1>
      <Suspense><Catalog products={products} types={typeTiles(products, "/shop")} /></Suspense>
    </div>
  );
}
