"use client";

import { useState } from "react";
import { ImageField } from "@/components/admin/image-field";
import { SortList } from "@/components/admin/sortable";
import { Field, GhostButton, Group, chipCls, inputCls } from "@/components/admin/ui";
import { COLLECTIONS } from "@/lib/collections";
import type { CardContent, ContactContent, FooterContent, HomeContent, HomeSlide, SocialLink, SocialNetwork, SocialsContent } from "@/lib/content";
import type { Product } from "@/lib/products";

export const Eye = ({ off }: { off?: boolean }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="3" />{off && <path d="M4 20 20 4" />}</svg>
);
export const ICON_BTN = "w-11 h-11 shrink-0 inline-flex items-center justify-center rounded-lg text-[#6E6E73] hover:text-[#131315] hover:bg-black/[0.05]";
export const ROW = "flex items-center gap-1 border border-black/10 bg-white rounded-xl pr-1.5";
const Thumb = ({ src, round }: { src?: string; round?: boolean }) => src ? <img src={src} alt="" draggable={false} className={`w-10 h-10 object-cover shrink-0 ${round ? "rounded-full" : "rounded-md"}`} /> : <span className="w-10 h-10 rounded-md bg-black/[0.06] shrink-0" />;

const PLACES = [
  ...["unisex", "anime", "gaming", "animals", "concept-art", "women", "getaway", "self-love", "off-duty", "wall-art", "new-arrivals", "bestsellers", "sale"].map((c) => [`/collections/${c}`, COLLECTIONS[c].label] as const),
  ["/shop", "Everything"] as const,
];
const FOCUS = [["20% 30%", "Left"], ["50% 30%", "Middle"], ["78% 30%", "Right"]] as const;
const nearest = (f?: string) => { const x = parseInt(f || "50"); return x < 35 ? "20% 30%" : x < 65 ? "50% 30%" : "78% 30%"; };

export function BannerPanel({ home, onChange, openId, onOpen, opensEmpty }: { home: HomeContent; onChange: (h: HomeContent) => void; openId?: string; onOpen: (id: string | undefined) => void; opensEmpty: (href: string) => boolean }) {
  const patch = (id: string, p: Partial<HomeSlide>) => onChange({ ...home, slides: home.slides.map((s) => (s.id === id ? { ...s, ...p } : s)) });
  const add = () => {
    const id = `banner-${Date.now()}`;
    onChange({ ...home, slides: [...home.slides, { id, title: "New banner", text: "", cta: "Shop now", href: "/collections/new-arrivals", image: "", active: true }] });
    onOpen(id);
  };
  return (
    <div className="space-y-3">
      <SortList ids={home.slides.map((s) => s.id)} onChange={(ids) => onChange({ ...home, slides: ids.map((id) => home.slides.find((s) => s.id === id)!) })} label={(id) => home.slides.find((s) => s.id === id)?.title ?? "banner"} className="space-y-2">
        {(id, handle) => {
          const s = home.slides.find((x) => x.id === id)!;
          const open = openId === id;
          const why = !s.active ? "Hidden" : !s.image ? "Needs a picture before it shows" : !s.title ? "Needs a heading before it shows" : opensEmpty(s.href) ? "Waiting: the page it opens has no products" : "Showing";
          return (
            <div className="border border-black/10 bg-white rounded-xl">
              <div className="flex items-center gap-1 pr-1.5">
                {handle}
                <button type="button" onClick={() => onOpen(open ? undefined : id)} aria-expanded={open} className="flex-1 min-w-0 flex items-center gap-3 py-2 text-left">
                  <Thumb src={s.image} />
                  <span className="min-w-0"><span className="block text-[14px] font-medium truncate">{s.title || "No heading"}</span><span className="block text-[12px] leading-4 text-[#6E6E73]">{why}</span></span>
                </button>
                <button type="button" onClick={() => patch(id, { active: !s.active })} aria-label={s.active ? `Hide ${s.title}` : `Show ${s.title}`} className={ICON_BTN}><Eye off={!s.active} /></button>
              </div>
              {open && (
                <div className="p-3.5 pt-2 space-y-4 border-t border-black/[0.07]">
                  <ImageField label="Picture" value={s.image} focus={s.focus} onChange={(image) => patch(id, { image })} />
                  <Field label="Heading"><input value={s.title} onChange={(e) => patch(id, { title: e.target.value })} className={inputCls} /></Field>
                  <Field label="Text"><textarea rows={2} value={s.text} onChange={(e) => patch(id, { text: e.target.value })} className={inputCls} /></Field>
                  <Field label="Button words"><input value={s.cta} onChange={(e) => patch(id, { cta: e.target.value })} className={inputCls} /></Field>
                  <Field label="Button opens">
                    <select value={s.href} onChange={(e) => patch(id, { href: e.target.value })} className={inputCls}>
                      {!PLACES.some(([h]) => h === s.href) && <option value={s.href}>{s.href}</option>}
                      {PLACES.map(([h, label]) => <option key={h} value={h}>{label}</option>)}
                    </select>
                  </Field>
                  <Group label="Side of the picture to keep on phones"><div className="flex gap-2">{FOCUS.map(([v, label]) => <button key={v} type="button" aria-pressed={nearest(s.focus) === v} onClick={() => patch(id, { focus: v })} className={chipCls(nearest(s.focus) === v)}>{label}</button>)}</div></Group>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" aria-pressed={!!s.women} onClick={() => patch(id, { women: !s.women })} className={chipCls(!!s.women)}>Women’s lettering</button>
                    <button type="button" onClick={() => onChange({ ...home, slides: home.slides.filter((x) => x.id !== id) })} className="min-h-[44px] px-3 text-[13px] text-red-700 underline underline-offset-4">Remove banner</button>
                  </div>
                </div>
              )}
            </div>
          );
        }}
      </SortList>
      <GhostButton type="button" onClick={add}>Add a banner</GhostButton>
    </div>
  );
}

export function TilesPanel({ tiles, hidden, images, onOrder, onHide, onImage }: { tiles: { id: string; label: string; image: string }[]; hidden: string[]; images: Record<string, string>; onOrder: (ids: string[]) => void; onHide: (id: string) => void; onImage: (id: string, url: string) => void }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <SortList ids={tiles.map((t) => t.id)} onChange={onOrder} label={(id) => tiles.find((t) => t.id === id)?.label ?? id} className="space-y-2">
      {(id, handle) => {
        const t = tiles.find((x) => x.id === id)!;
        const off = hidden.includes(id);
        return (
          <div className="border border-black/10 bg-white rounded-xl">
            <div className="flex items-center gap-1 pr-1.5">
              {handle}
              <button type="button" onClick={() => setOpen(open === id ? null : id)} aria-expanded={open === id} className="flex-1 min-w-0 flex items-center gap-3 py-2 text-left"><Thumb src={t.image} round /><span className={`text-[14px] font-medium truncate ${off ? "text-[#8A8A90] line-through" : ""}`}>{t.label}</span></button>
              <button type="button" onClick={() => onHide(id)} aria-label={off ? `Show ${t.label}` : `Hide ${t.label}`} className={ICON_BTN}><Eye off={off} /></button>
            </div>
            {open === id && <div className="p-3 pt-0"><ImageField label={`${t.label} picture`} value={images[id] ?? ""} fallback={t.image} onChange={(url) => onImage(id, url)} /></div>}
          </div>
        );
      }}
    </SortList>
  );
}

export function CardsPanel({ cards, own, onChange, lines }: { cards: { slug: string; title: string; blurb: string; image: string }[]; own: Record<string, CardContent>; onChange: (slug: string, p: CardContent) => void; lines?: boolean }) {
  return (
    <div className="space-y-6">
      {cards.map((c) => (
        <div key={c.slug} className="space-y-3">
          <ImageField label={`${c.title} picture`} value={own[c.slug]?.image ?? ""} fallback={c.image} onChange={(image) => onChange(c.slug, { image })} />
          <Field label="Name"><input value={own[c.slug]?.title ?? c.title} onChange={(e) => onChange(c.slug, { title: e.target.value })} className={inputCls} /></Field>
          <Field label={lines ? "Short line" : "Line on its own page"}><textarea rows={2} value={own[c.slug]?.blurb ?? c.blurb} onChange={(e) => onChange(c.slug, { blurb: e.target.value })} className={inputCls} /></Field>
        </div>
      ))}
    </div>
  );
}

/** Search and add products, then drag them into order. Shared by the home page rows and the special deal. */
export function ProductPicker({ pool, ids, onChange, max = 24, empty, hint }: { pool: Product[]; ids: string[]; onChange: (ids: string[]) => void; max?: number; empty?: string; hint?: (p: Product) => string }) {
  const [q, setQ] = useState("");
  const known = ids.filter((id) => pool.some((p) => p.id === id));
  const found = pool.filter((p) => !known.includes(p.id) && p.name.toLowerCase().includes(q.trim().toLowerCase())).slice(0, q.trim() ? 8 : 5);
  const get = (id: string) => pool.find((p) => p.id === id)!;
  return (
    <div className="space-y-3">
      {known.length === 0 && empty && <p className="text-[13px] leading-5 text-[#6E6E73]">{empty}</p>}
      <SortList ids={known} onChange={onChange} label={(id) => get(id).name} className="space-y-2">
        {(id, handle) => (
          <div className={ROW}>
            {handle}
            <Thumb src={get(id).images[0]} />
            <span className="flex-1 min-w-0 pl-2 py-2"><span className="block text-[13px] font-medium truncate">{get(id).name}</span><span className="block text-[12px] text-[#6E6E73]">{hint?.(get(id)) ?? `$${get(id).price.toFixed(2)}`}</span></span>
            <button type="button" onClick={() => onChange(known.filter((x) => x !== id))} aria-label={`Take out ${get(id).name}`} className={ICON_BTN}>✕</button>
          </div>
        )}
      </SortList>
      {known.length < max ? (
        <div>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search your products" aria-label="Search your products" className={inputCls} />
          <div className="mt-2 space-y-1">
            {found.map((p) => (
              <button key={p.id} type="button" onClick={() => { onChange([...known, p.id]); setQ(""); }} className="w-full flex items-center gap-3 p-1.5 rounded-lg text-left hover:bg-black/[0.04]">
                <Thumb src={p.images[0]} /><span className="flex-1 min-w-0 text-[13px] truncate">{p.name}</span><span className="shrink-0 pr-2 text-[13px] font-medium underline underline-offset-4">Add</span>
              </button>
            ))}
            {q.trim() && !found.length && <p className="p-2 text-[13px] text-[#6E6E73]">Nothing here matches “{q}”.</p>}
          </div>
        </div>
      ) : <p className="text-[13px] text-[#6E6E73]">That is the most it can hold. Take one out to add another.</p>}
    </div>
  );
}

const NETWORKS: [SocialNetwork, string][] = [["instagram", "Instagram"], ["tiktok", "TikTok"], ["pinterest", "Pinterest"], ["facebook", "Facebook"], ["youtube", "YouTube"], ["x", "X"]];

export function FooterPanel({ footer, contact, socials, onFooter, onContact, onSocials }: { footer: FooterContent; contact: ContactContent; socials: SocialsContent; onFooter: (f: FooterContent) => void; onContact: (c: ContactContent) => void; onSocials: (s: SocialsContent) => void }) {
  const set = (id: string, p: Partial<SocialLink>) => onSocials({ ...socials, links: socials.links.map((l) => (l.id === id ? { ...l, ...p } : l)) });
  const get = (id: string) => socials.links.find((l) => l.id === id)!;
  return (
    <div className="space-y-4">
      <Field label="About the shop"><textarea rows={3} value={footer.blurb} onChange={(e) => onFooter({ ...footer, blurb: e.target.value })} className={inputCls} /></Field>
      <Field label="Support email"><input type="email" value={contact.email} onChange={(e) => onContact({ ...contact, email: e.target.value })} className={inputCls} /></Field>
      <Field label="When you answer"><input value={contact.hours} onChange={(e) => onContact({ ...contact, hours: e.target.value })} className={inputCls} /></Field>
      <Field label="Small line at the very bottom"><input value={footer.bottomNote} onChange={(e) => onFooter({ ...footer, bottomNote: e.target.value })} className={inputCls} /></Field>
      <Group label="Social links" hint="Paste the link to your page. A network without a link stays off the shop.">
        <SortList ids={socials.links.map((l) => l.id)} onChange={(ids) => onSocials({ ...socials, links: ids.map(get) })} label={(id) => get(id).network} className="space-y-2">
          {(id, handle) => {
            const l = get(id);
            return (
              <div className="border border-black/10 bg-white rounded-xl pb-2.5 pr-2.5">
                <div className="flex items-center gap-1">
                  {handle}
                  <select aria-label="Network" value={l.network} onChange={(e) => set(id, { network: e.target.value as SocialNetwork })} className="flex-1 min-h-11 bg-transparent text-[14px] font-medium">{NETWORKS.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select>
                  <button type="button" onClick={() => set(id, { active: !l.active })} aria-label={l.active ? `Hide ${l.network}` : `Show ${l.network}`} className={ICON_BTN}><Eye off={!l.active} /></button>
                  <button type="button" onClick={() => onSocials({ ...socials, links: socials.links.filter((x) => x.id !== id) })} aria-label={`Remove ${l.network}`} className={ICON_BTN}>✕</button>
                </div>
                <div className="pl-2.5"><input aria-label={`${l.network} link`} value={l.url} onChange={(e) => set(id, { url: e.target.value.trim() })} placeholder="https://…" inputMode="url" className={inputCls} /></div>
              </div>
            );
          }}
        </SortList>
        <div className="mt-2"><GhostButton type="button" onClick={() => onSocials({ ...socials, links: [...socials.links, { id: `s-${Date.now()}`, network: NETWORKS.find(([n]) => !socials.links.some((l) => l.network === n))?.[0] ?? "instagram", url: "", active: true }] })}>Add a network</GhostButton></div>
      </Group>
    </div>
  );
}
