"use client";

import Link from "next/link";
import { useState } from "react";
import { ImageField } from "@/components/admin/image-field";
import { ProductPicker } from "@/components/admin/home-panels";
import { SaveBar } from "@/components/admin/save-bar";
import { Card, Field, GhostButton, PrimaryButton, inputCls } from "@/components/admin/ui";
import { put, useDraft } from "@/components/admin/use-draft";
import { countIn, OWNER_COLLECTIONS } from "@/lib/collection-status";
import { COLLECTIONS, FASHION } from "@/lib/collections";
import type { CardContent, LayoutContent } from "@/lib/content";
import type { HomeCard } from "@/lib/home";
import type { Product } from "@/lib/products";

export type Piece = Product & { active: boolean };

const AUTO: Record<string, string> = {
  "wall-art": "Every wallpaper, poster and framed piece in the shop goes here by itself.",
  "new-arrivals": "The newest products in the shop go here by themselves.",
  bestsellers: "Fills by itself from real paid orders.",
  sale: "Every product with a discount goes here by itself.",
};
const products = (n: number) => `${n} ${n === 1 ? "product" : "products"}`;

export function CollectionsManager({ initial, cards, layout, autoLive, start }: { initial: Piece[]; cards: HomeCard[]; layout: LayoutContent; autoLive: Record<string, number>; start: string | null }) {
  const [list, setList] = useState(initial);
  const [open, setOpen] = useState<string | null>(start);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const d = useDraft({ layout }, (c) => put("/api/admin/content", c));
  const own = d.draft.layout.cards;
  const edit = (slug: string, p: CardContent) => d.change({ layout: { ...d.draft.layout, cards: { ...own, [slug]: { ...own[slug], ...p } } } }, `card-${slug}-${Object.keys(p)}`);
  const name = (slug: string) => own[slug]?.title || COLLECTIONS[slug].title;
  const isOff = (slug: string) => (slug in AUTO ? !autoLive[slug] : !countIn(slug, list).live);

  const act = async (job: () => Promise<string>) => {
    setBusy(true);
    setNote("");
    try { setNote(await job()); } catch (e) { setNote(e instanceof Error ? e.message : "That didn’t save. Try again."); } finally { setBusy(false); }
  };
  const show = (slug: string, ids: string[]) => act(async () => {
    const res = await fetch("/api/admin/products/bulk", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids, action: "show" }) });
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "That didn’t save. Try again.");
    setList((l) => l.map((p) => (ids.includes(p.id) ? { ...p, active: true } : p)));
    return `${products(ids.length)} now in the shop. Shoppers can see ${name(slug)}.`;
  });
  const add = (slug: string, id: string) => act(async () => {
    const p = list.find((x) => x.id === id)!;
    const parent = COLLECTIONS[slug].parent?.href.split("/").pop();
    const collections = [...new Set([...(p.collections ?? []), slug, ...(parent ? [parent] : [])])] as Piece["collections"];
    await put("/api/admin/products", { id, collections });
    setList((l) => l.map((x) => (x.id === id ? { ...x, collections } : x)));
    return `${p.name} is now in ${name(slug)}.${p.active ? "" : " It is still hidden from the shop."}`;
  });

  const row = (slug: string) => {
    const c = cards.find((x) => x.slug === slug)!;
    const auto = AUTO[slug];
    const { live, hidden } = auto ? { live: autoLive[slug], hidden: 0 } : countIn(slug, list);
    const waiting = list.filter((p) => !p.active && p.collections?.includes(slug as never));
    const status = live ? `In the shop, ${products(live)}${hidden ? `, ${hidden} more hidden` : ""}` : hidden ? `Not in the shop: its ${products(hidden)} ${hidden === 1 ? "is" : "are"} hidden` : auto ? "Not in the shop yet" : "Not in the shop: it has no products";
    return (
      <Card key={slug} className={COLLECTIONS[slug].parent ? "ml-4 sm:ml-8" : ""}>
        <button type="button" data-collection={slug} aria-expanded={open === slug} onClick={() => { setOpen(open === slug ? null : slug); setNote(""); }} className="w-full flex items-center gap-3 p-3 sm:p-4 text-left">
          {own[slug]?.image || c.image ? <img src={own[slug]?.image || c.image} alt="" className="w-14 h-14 rounded-lg object-cover shrink-0" /> : <span className="w-14 h-14 rounded-lg bg-black/[0.05] shrink-0" />}
          <span className="flex-1 min-w-0">
            <span className="block text-[15px] leading-5 font-medium">{name(slug)}</span>
            <span className={`mt-1 flex items-start gap-2 text-[13px] leading-[18px] ${live ? "text-[#1E7A3C]" : "text-[#A8483B]"}`}><span className="mt-[5px] w-2 h-2 rounded-full bg-current shrink-0" />{status}</span>
          </span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`shrink-0 mr-1 transition-transform ${open === slug ? "rotate-180" : ""}`}><path d="m6 9 6 6 6-6" /></svg>
        </button>
        {open === slug && (
          <div className="border-t border-black/[0.07] p-4 sm:p-5 space-y-6">
            {note && <p role="status" className="text-[14px] leading-5 bg-[#F3F3F1] rounded-xl px-4 py-3">{note}</p>}
            {auto ? <p className="text-[14px] leading-5 text-[#6E6E73]">{auto}</p> : (
              <section aria-label="Products" className="space-y-3">
                <h2 className="text-[15px] font-semibold">Products</h2>
                {!live && <p className="text-[14px] leading-5 text-[#6E6E73]">The shop leaves out a collection until at least one of its products is showing. {hidden ? "Check the prices below, then show them." : "Add one below."}</p>}
                {waiting.length > 0 && (
                  <>
                    <ul className="border border-black/10 rounded-xl divide-y divide-black/[0.07] max-h-[340px] overflow-y-auto">
                      {waiting.map((p) => (
                        <li key={p.id} className="flex items-center gap-3 p-2">
                          <img src={p.images[0]} alt="" loading="lazy" className="w-11 h-11 rounded-md object-cover shrink-0" />
                          <span className="flex-1 min-w-0"><span className="block text-[14px] leading-5 truncate">{p.name}</span><span className="block text-[13px] text-[#6E6E73]">${p.price.toFixed(2)}, hidden</span></span>
                          <button type="button" disabled={busy} onClick={() => show(slug, [p.id])} aria-label={`Show ${p.name}`} className="shrink-0 min-h-11 px-4 rounded-lg border border-black/15 text-[14px] font-medium hover:border-[#131315] disabled:opacity-50">Show</button>
                        </li>
                      ))}
                    </ul>
                    {waiting.length > 1 && <PrimaryButton type="button" disabled={busy} onClick={() => show(slug, waiting.map((p) => p.id))}>Show all {waiting.length} in the shop</PrimaryButton>}
                  </>
                )}
                <div className="flex flex-wrap gap-2">
                  {live + hidden > 0 && <Link href={`/admin/products?in=${slug}`} className="min-h-11 px-4 inline-flex items-center rounded-xl border border-black/15 bg-white text-[14px] font-medium hover:border-[#131315]">Edit or hide its products</Link>}
                  <Link href={`/admin/products?new=${slug}`} className="min-h-11 px-4 inline-flex items-center rounded-xl border border-black/15 bg-white text-[14px] font-medium hover:border-[#131315]">Make a new product for it</Link>
                </div>
                <Existing key={slug} pool={list.filter((p) => FASHION.includes(p.category) && !p.collections?.includes(slug as never))} busy={busy} onAdd={(id) => add(slug, id)} />
              </section>
            )}
            <section aria-label="Name and picture" className="space-y-3">
              <h2 className="text-[15px] font-semibold">Name and picture</h2>
              <ImageField label={`${name(slug)} picture`} value={own[slug]?.image ?? ""} fallback={c.image} onChange={(image) => edit(slug, { image })} />
              <Field label="Name"><input value={own[slug]?.title ?? c.title} onChange={(e) => edit(slug, { title: e.target.value })} className={inputCls} /></Field>
              <Field label="Line on its own page"><textarea rows={2} value={own[slug]?.blurb ?? c.blurb} onChange={(e) => edit(slug, { blurb: e.target.value })} className={inputCls} /></Field>
              <p className="text-[13px] leading-5 text-[#6E6E73]">Press Save at the top to keep these.</p>
            </section>
          </div>
        )}
      </Card>
    );
  };

  return (
    <div>
      <SaveBar title="Collections" d={d} view={open ? `/collections/${open}` : "/"} done={open && isOff(open) ? `Saved. ${name(open)} shows once it has a product in the shop.` : undefined} />
      <div className="max-w-[820px]">
        <p className="mb-4 text-[14px] leading-5 text-[#6E6E73]">A collection appears in the menu and on the homepage by itself, as soon as one of its products is in the shop.</p>
        <div data-tour="collection-list" className="space-y-2">{OWNER_COLLECTIONS.map(row)}</div>
        <h2 className="mt-8 mb-3 text-[16px] font-semibold">These fill by themselves</h2>
        <div className="space-y-2">{Object.keys(AUTO).map(row)}</div>
      </div>
    </div>
  );
}

function Existing({ pool, busy, onAdd }: { pool: Piece[]; busy: boolean; onAdd: (id: string) => void }) {
  const [on, setOn] = useState(false);
  if (!pool.length) return null;
  if (!on) return <GhostButton type="button" onClick={() => setOn(true)}>Put in a product you already have</GhostButton>;
  return <div className={busy ? "opacity-50 pointer-events-none" : ""}><ProductPicker pool={pool} ids={[]} onChange={([id]) => id && onAdd(id)} /></div>;
}
