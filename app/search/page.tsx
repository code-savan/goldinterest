import type { Metadata } from "next";
import Form from "next/form";
import { Suspense } from "react";
import { Catalog } from "@/components/catalog";
import { ProductRow, SectionHead } from "@/components/product-row";
import { COLLECTIONS } from "@/lib/collections";
import { categoryLabels, type Product } from "@/lib/products";
import { getProducts } from "@/lib/store";

export const metadata: Metadata = { title: "Search", robots: { index: false } };

const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
/** "hoodies" finds "hoodie", "tee" finds "T-shirt". */
const stem = (w: string) => (w.length > 3 ? w.replace(/(?<!s)s$/, "") : w);
const ALIAS: Record<string, string> = { "tshirt": "tee", "t-shirt": "tee", "jumper": "sweatshirt", "sweater": "sweatshirt", "bag": "tote", "print": "poster", "women": "women", "woman": "women" };

function score(p: Product, words: string[]) {
  const name = fold(p.name);
  const rest = fold([categoryLabels[p.category], p.category === "tee-shirts" ? "tee t-shirt" : "", p.description, ...p.colors.map((c) => c.name), ...(p.collections ?? []).map((c) => COLLECTIONS[c]?.title ?? c)].join(" "));
  let total = 0;
  for (const w of words) {
    const s = name.includes(w) ? 3 : rest.includes(w) ? 1 : 0;
    if (!s) return 0;
    total += s;
  }
  return total;
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw ?? "").trim().slice(0, 80);
  const all = await getProducts(true);
  const words = fold(q).split(/\s+/).filter(Boolean).map(stem).map((w) => ALIAS[w] ?? w);
  const hits = words.length ? all.map((p) => ({ p, s: score(p, words) })).filter((x) => x.s).sort((a, b) => b.s - a.s).map((x) => x.p) : [];

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-8 pb-16 lg:pb-24">
      <h1 className="font-head font-semibold tracking-[-0.03em] text-[28px] lg:text-[40px] leading-tight break-words">{q ? (hits.length ? `Results for “${q}”` : `Nothing found for “${q}”`) : "Search the store"}</h1>
      <Form action="/search" role="search" className="mt-5 mb-6 flex max-w-[560px]">
        <label htmlFor="q" className="sr-only">Search the store</label>
        <input key={q} id="q" name="q" type="search" defaultValue={q} placeholder="Search hoodies, koi, wallpaper" className="flex-1 min-w-0 h-12 px-4 bg-white border border-[#D6CFC6] text-[16px]" />
        <button className="h-12 px-6 bg-charcoal text-white text-[15px] font-medium">Search</button>
      </Form>
      {hits.length ? <Suspense><Catalog products={hits} /></Suspense> : (
        <section className="pt-6">
          <SectionHead title="New in the store" href="/collections/new-arrivals">{q ? "Check the spelling, or try a shorter word such as hoodie, tee or poster." : undefined}</SectionHead>
          <ProductRow products={[...all].sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? "")).slice(0, 4)} />
        </section>
      )}
    </div>
  );
}
