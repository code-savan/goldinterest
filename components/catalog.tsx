"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { COLLECTIONS, EDITS, INTERESTS } from "@/lib/collections";
import { categoryLabels, type Product } from "@/lib/products";
import { colorFamily, FAMILY_SWATCH } from "@/lib/product-utils";
import { ProductCard } from "./product-card";
import { TilePic } from "./tile-row";
import type { Tile } from "@/lib/tiles";
import { CloseIcon, FilterIcon } from "./icons";

const PRICES = [
  { id: "0-40", label: "Under $40", min: 0, max: 40 },
  { id: "40-75", label: "$40 to $75", min: 40, max: 75 },
  { id: "75-150", label: "$75 to $150", min: 75, max: 150 },
  { id: "150-up", label: "$150 and over", min: 150, max: Infinity },
];
const SORTS = [["featured", "Featured"], ["newest", "Newest"], ["price-asc", "Price: Low to High"], ["price-desc", "Price: High to Low"]] as const;
const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "2XL", "3XL", "4XL", "5XL", "One size"];
const COLLECTION_FILTERS = ["unisex", ...INTERESTS, "women", ...EDITS];
const KEYS = ["type", "size", "color", "price", "collection"] as const;
type Key = (typeof KEYS)[number];

const allSizes = (p: Product) => (p.colors.some((c) => c.sizes?.length) ? [...new Set(p.colors.flatMap((c) => c.sizes ?? p.sizes ?? []))] : p.sizes ?? []);
const test: Record<Key, (p: Product, v: string) => boolean> = {
  type: (p, v) => p.category === v,
  size: (p, v) => allSizes(p).includes(v),
  color: (p, v) => p.colors.some((c) => colorFamily(c.hex) === v),
  price: (p, v) => { const r = PRICES.find((x) => x.id === v); return !!r && p.price >= r.min && p.price < r.max; },
  collection: (p, v) => Boolean(p.collections?.some((c) => c === v)),
};

/** Product grid with filters and sorting. The address bar holds the state, so a filtered page can be shared. */
export function Catalog({ products, hideCollections, types = [] }: { products: Product[]; hideCollections?: boolean; /** Picture buttons for the product types on this page. */ types?: Tile[] }) {
  const params = useSearchParams();
  const pathname = usePathname();
  const [sheet, setSheet] = useState(false);
  const close = useRef<HTMLButtonElement>(null);

  const active = useMemo(() => Object.fromEntries(KEYS.map((k) => [k, (params.get(k) ?? "").split(",").filter(Boolean)])) as Record<Key, string[]>, [params]);
  const sort = params.get("sort") ?? "featured";
  const activeCount = KEYS.reduce((n, k) => n + active[k].length, 0);

  const write = (change: (q: URLSearchParams) => void) => {
    const q = new URLSearchParams(params.toString());
    change(q);
    window.history.replaceState(null, "", q.size ? `${pathname}?${q}` : pathname);
  };
  const toggle = (k: Key, v: string) => write((q) => {
    const next = active[k].includes(v) ? active[k].filter((x) => x !== v) : [...active[k], v];
    if (next.length) q.set(k, next.join(",")); else q.delete(k);
  });
  const clear = () => write((q) => KEYS.forEach((k) => q.delete(k)));

  const passes = (p: Product, skip?: Key) => KEYS.every((k) => k === skip || !active[k].length || active[k].some((v) => test[k](p, v)));
  const shown = products.filter((p) => passes(p));
  if (sort === "newest") shown.sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
  if (sort === "price-asc") shown.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") shown.sort((a, b) => b.price - a.price);

  const uniq = (l: string[]) => [...new Set(l)];
  const options: Record<Key, { v: string; label: string }[]> = {
    type: uniq(products.map((p) => p.category)).map((v) => ({ v, label: categoryLabels[v as Product["category"]] ?? v })),
    size: uniq(products.flatMap(allSizes)).sort((a, b) => ((SIZE_ORDER.indexOf(a) + 1 || 99) - (SIZE_ORDER.indexOf(b) + 1 || 99)) || a.localeCompare(b)).map((v) => ({ v, label: v })),
    color: Object.keys(FAMILY_SWATCH).filter((f) => products.some((p) => test.color(p, f))).map((v) => ({ v, label: v })),
    price: PRICES.filter((r) => products.some((p) => test.price(p, r.id))).map((r) => ({ v: r.id, label: r.label })),
    collection: hideCollections ? [] : COLLECTION_FILTERS.filter((c) => products.some((p) => test.collection(p, c))).map((v) => ({ v, label: COLLECTIONS[v].label })),
  };
  const count = (k: Key, v: string) => products.filter((p) => passes(p, k) && test[k](p, v)).length;

  useEffect(() => {
    if (!sheet) return;
    close.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheet(false);
    document.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; document.removeEventListener("keydown", onKey); };
  }, [sheet]);

  const groups: { k: Key; title: string }[] = [{ k: "type", title: "Product type" }, { k: "size", title: "Size" }, { k: "color", title: "Colour" }, { k: "price", title: "Price" }, { k: "collection", title: "Collection" }];
  const panel = groups.filter(({ k }) => options[k].length > 1).map(({ k, title }) => (
    <Group key={k} title={title}>
      {k === "size" ? (
        <div className="flex flex-wrap gap-1.5">
          {options.size.map(({ v }) => { const on = active.size.includes(v); return (<button key={v} type="button" aria-pressed={on} disabled={!on && !count("size", v)} onClick={() => toggle("size", v)} className={`min-w-11 h-11 px-2.5 border text-[13px] disabled:opacity-35 ${on ? "bg-charcoal border-charcoal text-white" : "border-[#D6CFC6] hover:border-charcoal"}`}>{v}</button>); })}
        </div>
      ) : (
        <ul>
          {options[k].map(({ v, label }) => { const on = active[k].includes(v); const n = count(k, v); return (
            <li key={v}>
              <label className={`flex items-center gap-3 min-h-11 lg:min-h-9 text-[14px] cursor-pointer ${!on && !n ? "opacity-40" : ""}`}>
                <input type="checkbox" checked={on} disabled={!on && !n} onChange={() => toggle(k, v)} className="w-[18px] h-[18px] accent-[#3A2A2C]" />
                {k === "color" && <span className="w-4 h-4 rounded-full border border-black/30" style={{ background: FAMILY_SWATCH[v] }} />}
                <span className="flex-1">{label}</span><span className="text-muted text-[13px]">{n}</span>
              </label>
            </li>); })}
        </ul>
      )}
    </Group>
  ));

  const sortBox = (
    <label className="flex items-center gap-2 text-[14px]">
      <span className="hidden sm:inline text-muted">Sort by</span>
      <select aria-label="Sort products" value={sort} onChange={(e) => write((q) => (e.target.value === "featured" ? q.delete("sort") : q.set("sort", e.target.value)))} className="h-11 bg-transparent font-medium pr-1 cursor-pointer max-w-[170px]">
        {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </label>
  );

  const oneType = active.type.length === 1 ? active.type[0] : "";
  return (
    <>
    {types.length > 1 && (
      <div role="group" aria-label="Product type" className="relative -mx-4 sm:-mx-6 lg:mx-0 px-4 sm:px-6 lg:px-1 pt-1 pb-3 lg:pb-7 flex gap-1.5 sm:gap-4 lg:gap-7 overflow-x-auto no-scrollbar">
        {types.map((t) => (
          <button key={t.id} type="button" aria-pressed={oneType === t.id} onClick={() => write((q) => (oneType === t.id ? q.delete("type") : q.set("type", t.id)))} className="shrink-0 w-[76px] lg:w-[104px] pt-1 flex flex-col items-center">
            <TilePic image={t.image} on={oneType === t.id} />
            <span className={`mt-2 text-[12px] lg:text-[14px] leading-4 ${oneType === t.id ? "font-semibold" : ""}`}>{t.label}</span>
          </button>
        ))}
      </div>
    )}
    <div className="lg:grid lg:grid-cols-[216px_minmax(0,1fr)] lg:gap-10">
      <aside aria-label="Filters" className="hidden lg:block">{panel}</aside>
      <div>
        <div className="sticky top-[60px] lg:static z-20 bg-background -mx-4 px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0 flex items-center justify-between border-b border-[#E8E4DE] h-[52px]">
          <button type="button" onClick={() => setSheet(true)} className="lg:hidden inline-flex items-center gap-2 h-11 text-[14px] font-medium"><FilterIcon />Filter{activeCount ? ` (${activeCount})` : ""}</button>
          <p className="text-[14px] text-muted" aria-live="polite">{shown.length} {shown.length === 1 ? "product" : "products"}</p>
          {sortBox}
        </div>

        {activeCount > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-3">
            {KEYS.flatMap((k) => active[k].map((v) => (
              <button key={k + v} type="button" onClick={() => toggle(k, v)} aria-label={`Remove filter ${options[k].find((o) => o.v === v)?.label ?? v}`} className="inline-flex items-center gap-1.5 h-9 pl-3 pr-2 bg-[#E8E4DE] text-[13px]">{options[k].find((o) => o.v === v)?.label ?? v}<CloseIcon className="w-3.5 h-3.5" /></button>
            )))}
            <button type="button" onClick={clear} className="h-9 px-2 text-[13px] underline underline-offset-4">Clear all</button>
          </div>
        )}

        {shown.length ? (
          <div className="mt-3 lg:mt-7 grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-2.5 gap-y-5 sm:gap-x-4 lg:gap-x-5 lg:gap-y-10">
            {shown.map((p, i) => <ProductCard key={p.id} product={p} priority={i < 4} />)}
          </div>
        ) : (
          <div className="py-20 text-center">
            <p className="font-head font-semibold text-[20px]">Nothing matches those filters</p>
            <button type="button" onClick={clear} className="mt-5 h-12 px-6 bg-charcoal text-white text-[15px] font-medium">Clear filters</button>
          </div>
        )}
      </div>

      {sheet && (
        <div className="lg:hidden fixed inset-0 z-[70]">
          <div className="absolute inset-0 bg-black/40" onClick={() => setSheet(false)} />
          <div role="dialog" aria-modal="true" aria-label="Filters" className="sheet-in absolute inset-x-0 bottom-0 max-h-[86dvh] bg-background flex flex-col">
            <div className="flex items-center justify-between pl-5 pr-2 h-14 border-b border-[#E8E4DE] shrink-0">
              <span className="font-head font-semibold text-[17px]">Filter</span>
              <button ref={close} type="button" aria-label="Close filters" onClick={() => setSheet(false)} className="w-11 h-11 flex items-center justify-center"><CloseIcon /></button>
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain px-5">{panel}</div>
            <div className="flex gap-3 p-4 pb-[max(16px,env(safe-area-inset-bottom))] border-t border-[#E8E4DE]">
              <button type="button" onClick={clear} className="h-12 px-5 border border-charcoal text-[15px]">Clear</button>
              <button type="button" onClick={() => setSheet(false)} className="flex-1 h-12 bg-charcoal text-white text-[15px] font-medium">Show {shown.length} {shown.length === 1 ? "product" : "products"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
    </>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (<fieldset className="py-5 lg:first:pt-3 border-b border-[#E8E4DE] last:border-0"><legend className="float-left w-full font-head font-semibold text-[15px] mb-2.5">{title}</legend><div className="clear-both">{children}</div></fieldset>);
}
