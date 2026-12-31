"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type MouseEvent } from "react";
import { BannerPanel, CardsPanel, Eye, FooterPanel, ICON_BTN, ProductPicker, TilesPanel } from "@/components/admin/home-panels";
import { Edit, SectionMock, Shell, type MockEdits } from "@/components/admin/home-mock";
import { SaveBar } from "@/components/admin/save-bar";
import { SortList } from "@/components/admin/sortable";
import { Field, GhostButton, chipCls, inputCls } from "@/components/admin/ui";
import { put, useDraft } from "@/components/admin/use-draft";
import { listWords } from "@/lib/collection-status";
import { COLLECTIONS, EDITS, INTERESTS, type CollectionSlug } from "@/lib/collections";
import { fullOrder, type CardContent, type CategoriesContent, type ContactContent, type FooterContent, type HomeContent, type LayoutContent, type SectionId, type SectionsContent, type SocialsContent } from "@/lib/content";
import { buildHome } from "@/lib/home";
import type { Product } from "@/lib/products";
import type { PublicOffer } from "@/lib/store";

export type HomeDraft = {
  announcement: string;
  featuredIds: string[];
  home: HomeContent;
  layout: LayoutContent;
  categories: CategoriesContent;
  sections: SectionsContent;
  footer: FooterContent;
  contact: ContactContent;
  socials: SocialsContent;
};
type Sel = SectionId | "headline" | "footer" | null;

const NAMES: Record<SectionId, string> = {
  banners: "Big banners",
  tiles: "Round shortcuts",
  collections: "Unisex and Women’s",
  sale: "On sale",
  new: "New arrivals",
  interests: "Interests",
  edits: "Women’s edits",
  bestsellers: "Bestsellers",
  decor: "Wall art",
  more: "More to explore",
  shipping: "Shipping message",
};
const WAITING: Record<SectionId, string> = {
  banners: "Shows once a banner has a picture and a heading.",
  tiles: "Shows once there are three shortcuts.",
  collections: "Shows once there is clothing in the shop.",
  sale: "Shows by itself once a product is on sale.",
  new: "Shows once there are products in the shop.",
  interests: "Shows once two interests have products.",
  edits: "Shows once the women’s edits have products.",
  bestsellers: "Shows by itself after four different products have been ordered.",
  decor: "Shows once there is wall art in the shop.",
  more: "Shows once there are four products.",
  shipping: "Shows once it has a heading.",
};
const PARTS: Partial<Record<SectionId, readonly string[]>> = { collections: ["unisex", "women"], interests: INTERESTS, edits: EDITS };
const HELP: Record<SectionId, string> = {
  banners: "The large pictures at the top. Drag to change which comes first.",
  tiles: "Drag to reorder, hide the ones you do not want, or tap one to change its picture.",
  collections: "The two doors into the shop. A new name also changes the page it opens.",
  sale: "Every product on sale appears here. Pick the ones that should come first.",
  new: "The newest products appear by themselves. Pick the ones that should come first.",
  interests: "One card for each interest that has products.",
  edits: "Three cards, then a row of women’s products.",
  bestsellers: "Chosen by real orders, so there is nothing to pick here.",
  decor: "Pick the wall art that should come first.",
  more: "A mix from the whole shop. Pick the ones that should come first.",
  shipping: "The dark band near the end of the page.",
};

export function HomepageEditor({ initial, settings, products, best, offer }: { initial: HomeDraft; settings: Record<string, unknown>; products: Product[]; best: string[]; offer?: PublicOffer }) {
  const d = useDraft<HomeDraft>(initial, async ({ announcement, featuredIds, ...content }, all) => {
    if (Object.keys(content).length) await put("/api/admin/content", content);
    if (announcement !== undefined || featuredIds) await put("/api/admin/settings", { ...settings, announcement: all.announcement, featuredIds: all.featuredIds });
  });
  const { draft, change } = d;
  /** Names the collections a section is waiting for, with the way to switch them on. */
  const missing = (id: SectionId) => {
    const off = (PARTS[id] ?? []).filter((s) => !products.some((p) => p.collections?.includes(s as CollectionSlug)));
    if (!off.length) return null;
    return (
      <p onClick={(e) => e.stopPropagation()} className="m-3 rounded-lg border border-dashed border-black/25 bg-white px-4 py-3 text-center text-[13px] leading-5 text-[#55555A]">
        {listWords(off.map((s) => COLLECTIONS[s].label))} {off.length === 1 ? "is" : "are"} not showing: no products in the shop yet. <Link href={off.length === 1 ? `/admin/collections?open=${off[0]}` : "/admin/collections"} className="font-medium text-[#131315] underline underline-offset-4">Open Collections</Link>
      </p>
    );
  };
  const { layout, home } = draft;
  const [sel, setSel] = useState<Sel>(null);
  const [sheet, setSheet] = useState(false);
  const [wide, setWide] = useState(false);
  const [slide, setSlide] = useState<string>();
  const h = useMemo(() => buildHome(products, best, draft.featuredIds, draft), [products, best, draft]);
  const order = fullOrder(layout.order);
  const hidden = (id: SectionId) => layout.hidden.includes(id);

  const lay = (p: Partial<LayoutContent>, key?: string) => change({ layout: { ...layout, ...p } }, key);
  const card = (slug: string, p: CardContent) => lay({ cards: { ...layout.cards, [slug]: { ...layout.cards[slug], ...p } } }, `card-${slug}-${Object.keys(p)}`);
  const arrange = (ids: string[]) => lay({ order: ids as SectionId[] }, "order");
  const toggle = (id: SectionId) => lay({ hidden: hidden(id) ? layout.hidden.filter((x) => x !== id) : [...layout.hidden, id] }, `hide-${id}-${hidden(id)}`);
  const edit: MockEdits = {
    title: (id, v) => lay({ titles: { ...layout.titles, [id]: v } }, `title-${id}`),
    sub: (id, v) => lay({ subs: { ...layout.subs, [id]: v } }, `sub-${id}`),
    slide: (id, p) => change({ home: { ...home, slides: home.slides.map((s) => (s.id === id ? { ...s, ...p } : s)) } }, `slide-${id}-${Object.keys(p)}`),
    card,
    shipping: (p) => change({ home: { ...home, ...p } }, `ship-${Object.keys(p)}`),
  };

  /** Clicking words lets you type; clicking anywhere else in a block also opens its options. */
  const pick = (id: Sel) => (e: MouseEvent) => {
    setSel(id);
    if (!(e.target as HTMLElement).closest("[contenteditable]")) setSheet(true);
  };
  const back = () => { setSel(null); setSheet(false); };
  useEffect(() => {
    if (!sheet) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setSheet(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheet]);

  const ring = (on: boolean) => (on ? "outline-2 -outline-offset-2 outline-[#C9A96E]" : "hover:outline-2 hover:-outline-offset-2 hover:outline-[#C9A96E]/45");
  const eye = (id: SectionId) => <button type="button" onClick={(e) => { e.stopPropagation(); toggle(id); }} aria-label={hidden(id) ? `Show ${NAMES[id]}` : `Hide ${NAMES[id]}`} title={hidden(id) ? "Show on the shop" : "Hide from the shop"} className={ICON_BTN}><Eye off={hidden(id)} /></button>;

  const picks = (id: SectionId) => {
    const pool = h.pools[id] ?? [];
    const ids = id === "decor" ? draft.featuredIds : layout.picks[id] ?? [];
    const set = (next: string[]) => (id === "decor" ? change({ featuredIds: next }) : lay({ picks: { ...layout.picks, [id]: next } }, `picks-${id}`));
    return (
      <div className="space-y-3">
        <h3 className="text-[14px] font-medium">Products that come first</h3>
        <ProductPicker pool={pool} ids={ids} onChange={set} max={id === "more" ? 12 : 8} empty="None picked, so the shop fills this row by itself." />
        {!ids.some((x) => pool.some((p) => p.id === x)) && (h.rows[id]?.length ?? 0) > 0 && <GhostButton type="button" onClick={() => set(h.rows[id]!.map((p) => p.id))}>Start from what shows now</GhostButton>}
      </div>
    );
  };
  const heading = (id: SectionId) => (
    <>
      <Field label="Heading"><input value={layout.titles[id] ?? h.title(id)} onChange={(e) => edit.title(id, e.target.value)} className={inputCls} /></Field>
      {id !== "edits" && <Field label="Line under it"><input value={h.sub(id)} onChange={(e) => edit.sub(id, e.target.value)} className={inputCls} /></Field>}
    </>
  );

  const panel = () => {
    switch (sel) {
      case null:
        return (
          <SortList ids={order} onChange={arrange} label={(id) => NAMES[id as SectionId]} className="space-y-1.5">
            {(id, handle) => {
              const s = id as SectionId;
              return (
                <div className="flex items-center gap-1 rounded-xl border border-black/10 bg-white pr-1">
                  {handle}
                  <button type="button" onClick={() => { setSel(s); setSheet(true); document.getElementById(`block-${s}`)?.scrollIntoView({ behavior: "smooth", block: "center" }); }} className="flex-1 min-w-0 min-h-11 text-left">
                    <span className={`block text-[14px] font-medium ${hidden(s) ? "text-[#8A8A90]" : ""}`}>{NAMES[s]}</span>
                    {(hidden(s) || !h.ready[s]) && <span className="block text-[12px] leading-4 text-[#6E6E73]">{hidden(s) ? "Hidden" : "Waiting for products"}</span>}
                  </button>
                  {eye(s)}
                </div>
              );
            }}
          </SortList>
        );
      case "headline":
        return <Field label="Words at the very top"><input value={draft.announcement} onChange={(e) => change({ announcement: e.target.value })} placeholder="Leave empty to remove the bar" className={inputCls} /></Field>;
      case "footer":
        return <FooterPanel footer={draft.footer} contact={draft.contact} socials={draft.socials} onFooter={(footer) => change({ footer })} onContact={(contact) => change({ contact })} onSocials={(socials) => change({ socials })} />;
      case "banners":
        return <BannerPanel home={home} onChange={(v) => change({ home: v })} openId={slide} onOpen={setSlide} opensEmpty={h.opensEmpty} />;
      case "tiles":
        return (
          <TilesPanel
            tiles={h.allTiles}
            hidden={layout.tiles.hidden}
            images={Object.fromEntries(Object.entries(layout.cards).map(([k, c]) => [k, c.tile ?? ""]))}
            onOrder={(ids) => lay({ tiles: { ...layout.tiles, order: ids } }, "tiles")}
            onHide={(id) => lay({ tiles: { ...layout.tiles, hidden: layout.tiles.hidden.includes(id) ? layout.tiles.hidden.filter((x) => x !== id) : [...layout.tiles.hidden, id] } }, `tile-${id}`)}
            onImage={(id, tile) => card(id, { tile })}
          />
        );
      case "collections":
        return <div className="space-y-4"><CardsPanel cards={h.doors} own={layout.cards} onChange={card} />{missing(sel)}</div>;
      case "interests":
        return <div className="space-y-6">{heading(sel)}<CardsPanel cards={h.interests} own={layout.cards} onChange={card} />{missing(sel)}</div>;
      case "edits":
        return <div className="space-y-6">{heading(sel)}<CardsPanel cards={h.edits} own={layout.cards} onChange={card} lines />{missing(sel)}{picks(sel)}</div>;
      case "shipping":
        return (
          <div className="space-y-4">
            <Field label="Heading"><input value={home.shippingTitle} onChange={(e) => edit.shipping({ shippingTitle: e.target.value })} className={inputCls} /></Field>
            <Field label="Text"><textarea rows={3} value={home.shippingText} onChange={(e) => edit.shipping({ shippingText: e.target.value })} className={inputCls} /></Field>
          </div>
        );
      default:
        return <div className="space-y-5">{heading(sel)}{sel !== "bestsellers" && picks(sel)}</div>;
    }
  };
  const name = sel === null ? "Sections" : sel === "headline" ? "Headline bar" : sel === "footer" ? "Bottom of the page" : NAMES[sel];
  const help = sel === null ? "Drag to change the order. The eye hides a section." : sel === "headline" ? "It shows on every page of the shop." : sel === "footer" ? "It shows on every page of the shop." : HELP[sel];

  return (
    <div>
      <SaveBar title="Homepage" d={d}>
        <div data-tour="screen" role="group" aria-label="Preview size" className="flex gap-1 max-lg:hidden">
          {[["Phone", false], ["Computer", true]].map(([label, v]) => <button key={String(label)} type="button" aria-pressed={wide === v} onClick={() => setWide(v as boolean)} className={chipCls(wide === v)}>{label}</button>)}
        </div>
        <button type="button" onClick={() => { setSel(null); setSheet(true); }} className="xl:hidden min-h-11 px-3 sm:px-4 rounded-xl border border-black/15 bg-white text-[14px] font-medium">Arrange</button>
      </SaveBar>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 xl:grid-cols-[minmax(0,1fr)_380px] items-start">
        <div data-tour="canvas">
          <Shell wide={wide}>
            <div data-tour="headline" onClick={pick("headline")} className={`cursor-pointer bg-charcoal text-white text-center text-[12px] py-2 px-4 ${ring(sel === "headline")}`}>
              <Edit label="Headline bar: click to write" value={draft.announcement} onChange={(announcement) => change({ announcement })} />
            </div>
            <div className="flex items-center justify-between px-4 h-12 border-b border-border">
              <span className="font-head font-bold text-[14px]">GOLD INTEREST</span>
              <span className="text-[12px] text-muted">Search, account, bag</span>
            </div>
            {offer && (
              <Link href="/admin/discounts" className="flex items-center justify-between gap-3 bg-blush-soft text-cocoa px-4 py-2 text-[12px] hover:underline underline-offset-4">
                <span><strong className="text-sale">{offer.label}</strong> {offer.text || "your order"} with {offer.code}</span><span className="shrink-0">Edit in Discounts</span>
              </Link>
            )}

            <SortList ids={order} onChange={arrange} label={(id) => NAMES[id as SectionId]}>
              {(raw, handle) => {
                const id = raw as SectionId;
                const off = hidden(id), ready = h.ready[id];
                return (
                  <div id={`block-${id}`} data-tour={`block-${id}`} onClick={pick(id)} className={`cursor-pointer bg-background ${ring(sel === id)}`}>
                    <div className="flex items-center bg-[#F3F3F1] text-[#131315] border-y border-black/[0.08] pr-1" data-tour={id === order[1] ? "handle" : undefined}>
                      {handle}
                      <button type="button" className={`flex-1 min-w-0 min-h-11 text-left text-[13px] font-medium ${off ? "text-[#8A8A90]" : ""}`}>{NAMES[id]}{off && ", hidden"}</button>
                      {eye(id)}
                    </div>
                    {!off && (ready
                      ? <SectionMock id={id} h={h} wide={wide} slideId={slide} onSlide={setSlide} edit={edit} shipping={home} />
                      : <p className="m-3 rounded-lg border border-dashed border-black/25 px-4 py-6 text-center text-[13px] leading-5 text-muted">{WAITING[id]}</p>)}
                    {!off && missing(id)}
                  </div>
                );
              }}
            </SortList>

            <div data-tour="footer" onClick={pick("footer")} className={`cursor-pointer bg-stone border-t border-border px-4 py-6 ${ring(sel === "footer")}`}>
              <span className="font-head font-bold text-[14px]">GOLD INTEREST</span>
              <Edit as="p" label="About the shop" value={draft.footer.blurb} onChange={(blurb) => change({ footer: { ...draft.footer, blurb } })} className="mt-2 text-[12px] leading-[18px] text-muted" />
              <p className="mt-3 text-[12px]">{draft.contact.email}</p>
              <p className="mt-1 text-[12px] text-muted">{draft.socials.links.filter((l) => l.active && l.url).map((l) => l.network).join(", ") || "No social links yet. Click to add them."}</p>
              <Edit as="p" label="Small line at the bottom" value={draft.footer.bottomNote} onChange={(bottomNote) => change({ footer: { ...draft.footer, bottomNote } })} className="mt-4 text-[11px] leading-4 text-muted" />
            </div>
          </Shell>
        </div>

        {sheet && <div onClick={() => setSheet(false)} className="xl:hidden fixed inset-0 z-40 bg-black/25" />}
        <aside
          data-tour="panel"
          aria-label={name}
          className={`max-xl:fixed max-xl:inset-x-0 max-xl:bottom-0 max-xl:z-50 max-xl:max-h-[68dvh] max-xl:rounded-t-2xl max-xl:shadow-2xl ${sheet ? "" : "max-xl:hidden"} xl:sticky xl:top-[92px] xl:max-h-[calc(100dvh-112px)] xl:rounded-2xl xl:border xl:border-black/10 bg-[#FAFAF9] overflow-y-auto overscroll-contain safe-pb`}
        >
          <div className="sticky top-0 z-10 bg-[#FAFAF9] px-4 pt-4 pb-3 flex items-start gap-3">
            <div className="flex-1 min-w-0">
              <h2 className="text-[17px] leading-6 font-semibold">{name}</h2>
              <p className="mt-0.5 text-[13px] leading-[18px] text-[#6E6E73]">{help}</p>
            </div>
            {sel !== null ? <button type="button" onClick={back} className="shrink-0 min-h-11 px-2 text-[14px] font-medium underline underline-offset-4">Done</button> : <button type="button" onClick={() => setSheet(false)} className="xl:hidden shrink-0 min-h-11 px-2 text-[14px] font-medium underline underline-offset-4">Close</button>}
          </div>
          <div className="px-4 pb-5">{panel()}</div>
        </aside>
      </div>
    </div>
  );
}
