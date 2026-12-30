"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { SectionId } from "@/lib/content";
import type { HomeData } from "@/lib/home";
import { percentOff } from "@/lib/pricing";
import type { Product } from "@/lib/products";
import { sized } from "@/lib/product-utils";

/** Text the owner clicks and types over, right where it sits on the page. */
export function Edit({ value, onChange, label, className = "", as: Tag = "span" }: { value: string; onChange: (v: string) => void; label: string; className?: string; as?: "span" | "h2" | "p" }) {
  const el = useRef<HTMLElement>(null);
  const sync = () => { if (el.current && el.current.textContent !== value) el.current.textContent = value; };
  useEffect(() => { if (document.activeElement !== el.current) sync(); });
  return (
    <Tag
      ref={el as never}
      role="textbox"
      aria-label={label}
      tabIndex={0}
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      spellCheck
      onInput={(e) => onChange((e.currentTarget.textContent ?? "").replace(/\s*\n\s*/g, " "))}
      onBlur={() => requestAnimationFrame(sync)}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === "Escape") { e.preventDefault(); e.currentTarget.blur(); } }}
      data-hint={label}
      className={`block cursor-text rounded-[4px] outline-none ring-offset-2 ring-offset-transparent hover:ring-1 hover:ring-[#C9A96E] focus:ring-2 focus:ring-[#C9A96E] empty:before:content-[attr(data-hint)] empty:before:opacity-45 ${className}`}
    />
  );
}

const usd = (n: number) => `$${n.toFixed(2)}`;
const Pic = ({ src, className = "", focus }: { src?: string; className?: string; focus?: string }) =>
  src ? <img src={sized(src, 500)} alt="" loading="lazy" draggable={false} className={`w-full h-full object-cover ${className}`} style={{ objectPosition: focus }} /> : <span className="block w-full h-full bg-stone" />;

function Row({ items, wide, grid }: { items: Product[]; wide: boolean; grid?: boolean }) {
  return (
    <div className={`mt-3 ${grid ? `grid ${wide ? "grid-cols-6" : "grid-cols-3"} gap-2` : "flex gap-2 overflow-hidden"}`}>
      {(grid ? items.slice(0, wide ? 12 : 6) : items).map((p) => (
        <div key={p.id} className={grid ? "min-w-0" : `${wide ? "w-[22%]" : "w-[36%]"} shrink-0`}>
          <div className="aspect-[4/5] rounded-md overflow-hidden bg-stone"><Pic src={p.images[0]} /></div>
          <div className="mt-1 text-[11px] leading-[14px] truncate">{p.name}</div>
          <div className={`text-[11px] font-semibold ${percentOff(p) ? "text-sale" : ""}`}>{usd(p.price)}{percentOff(p) > 0 && <s className="ml-1 font-normal text-muted">{usd(p.oldPrice!)}</s>}</div>
        </div>
      ))}
    </div>
  );
}

export type MockEdits = {
  title: (id: SectionId, v: string) => void;
  sub: (id: SectionId, v: string) => void;
  slide: (id: string, p: { title?: string; text?: string; cta?: string }) => void;
  card: (slug: string, p: { title?: string; blurb?: string }) => void;
  shipping: (p: { shippingTitle?: string; shippingText?: string }) => void;
};

/** A small working copy of one home page block. Words can be typed over in place. */
export function SectionMock({ id, h, wide, slideId, onSlide, edit, shipping }: { id: SectionId; h: HomeData; wide: boolean; slideId?: string; onSlide: (id: string) => void; edit: MockEdits; shipping: { shippingTitle: string; shippingText: string } }) {
  const pad = wide ? "px-7 py-5" : "px-4 py-4";
  const head = (cta: string, className = "") => (
    <div className="flex items-end justify-between gap-4">
      <div className="min-w-0 flex-1">
        <Edit as="h2" label="Heading" value={h.title(id)} onChange={(v) => edit.title(id, v)} className={`${id === "edits" ? "font-editorial text-[22px]" : "font-head font-semibold text-[18px] tracking-[-0.02em]"} leading-tight ${className}`} />
        {id !== "edits" && <Edit as="p" label="Add a short line under the heading" value={h.sub(id)} onChange={(v) => edit.sub(id, v)} className="mt-1 text-[12px] leading-4 text-muted" />}
      </div>
      <span className="shrink-0 text-[12px] underline underline-offset-4">{cta}</span>
    </div>
  );
  const row = (cta = "Shop all", cls = "") => <div className={pad}>{head(cta, cls)}<Row items={h.rows[id] ?? []} wide={wide} grid={id === "more"} /></div>;

  switch (id) {
    case "banners": {
      const s = h.slides.find((x) => x.id === slideId) ?? h.slides[0];
      return (
        <div>
          <div className={`relative overflow-hidden bg-stone ${wide ? "aspect-[16/7]" : "aspect-[4/4.4]"}`}>
            <Pic src={s.image} focus={s.focus} />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/20 to-transparent" />
            <div className={`absolute inset-x-0 bottom-0 text-white ${wide ? "p-8 pb-10 max-w-[70%]" : "p-5 pb-9"}`}>
              <Edit key={`t${s.id}`} as="h2" label="Banner heading" value={s.title} onChange={(v) => edit.slide(s.id, { title: v })} className={`${s.women ? "font-editorial" : "font-head font-semibold tracking-[-0.02em]"} text-[26px] leading-[1.1]`} />
              <Edit key={`x${s.id}`} as="p" label="Banner text" value={s.text} onChange={(v) => edit.slide(s.id, { text: v })} className="mt-1.5 text-[13px] leading-[18px]" />
              <span className="mt-3 inline-flex rounded-full bg-white text-ink px-5 py-2 text-[13px] font-medium"><Edit key={`c${s.id}`} label="Button words" value={s.cta} onChange={(v) => edit.slide(s.id, { cta: v })} /></span>
            </div>
            {h.slides.length > 1 && (
              <div className="absolute inset-x-0 bottom-0 flex justify-center">
                {h.slides.map((x) => <button key={x.id} type="button" onClick={(e) => { e.stopPropagation(); onSlide(x.id); }} aria-label={`Show the banner ${x.title}`} aria-pressed={x.id === s.id} className="w-8 h-9 flex items-center justify-center"><span className={`block w-2 h-2 rounded-full ${x.id === s.id ? "bg-white" : "bg-white/50"}`} /></button>)}
              </div>
            )}
          </div>
        </div>
      );
    }
    case "tiles":
      return (
        <div className={`flex gap-3 overflow-hidden ${pad} ${wide ? "justify-center flex-wrap" : ""}`}>
          {h.tiles.map((t) => <div key={t.id} className="w-[58px] shrink-0 text-center"><span className="block w-[54px] h-[54px] mx-auto rounded-full overflow-hidden bg-stone"><Pic src={t.image} /></span><span className="mt-1.5 block text-[11px] leading-[13px]">{t.label}</span></div>)}
        </div>
      );
    case "collections":
      return (
        <div className={`grid gap-2 ${h.doors.length > 1 ? "grid-cols-2" : ""} ${pad}`}>
          {h.doors.map((d) => (
            <div key={d.slug} className={`relative overflow-hidden rounded-lg bg-stone ${wide ? "aspect-[16/10]" : "aspect-[4/5]"}`}>
              <Pic src={d.image} focus="50% 25%" />
              <div className="absolute inset-x-0 bottom-0 p-3 pt-10 bg-gradient-to-t from-ink/70 to-transparent text-white"><Edit label="Name" value={d.title} onChange={(v) => edit.card(d.slug, { title: v })} className={`text-[18px] leading-tight ${d.slug === "women" ? "font-editorial" : "font-head font-semibold"}`} /></div>
            </div>
          ))}
        </div>
      );
    case "interests":
      return (
        <div className={pad}>
          {head("All unisex")}
          <div className={`mt-3 grid gap-2 ${wide ? "grid-cols-4" : "grid-cols-2"}`}>
            {h.interests.map((c, i) => (
              <div key={c.slug} className={`rounded-lg overflow-hidden ${["bg-sky", "bg-sand", "bg-sage", "bg-blush-soft"][i % 4]}`}>
                <div className="aspect-[5/4] overflow-hidden"><Pic src={c.image} /></div>
                <div className="px-2.5 py-2"><Edit label="Name" value={c.title} onChange={(v) => edit.card(c.slug, { title: v })} className="font-head font-bold text-[14px] leading-tight" /></div>
              </div>
            ))}
          </div>
        </div>
      );
    case "edits":
      return (
        <div className={`bg-blush-soft text-cocoa ${pad}`}>
          {head("All women’s")}
          <div className="mt-3 grid grid-cols-3 gap-2">
            {h.edits.map((c) => (
              <div key={c.slug} className="min-w-0">
                <div className="aspect-[4/5] rounded-lg overflow-hidden bg-rose"><Pic src={c.image} /></div>
                <Edit label="Name" value={c.title} onChange={(v) => edit.card(c.slug, { title: v })} className="mt-1.5 font-editorial text-[14px] leading-tight" />
                <Edit as="p" label="Short line" value={c.blurb} onChange={(v) => edit.card(c.slug, { blurb: v })} className="mt-1 text-[11px] leading-[14px] text-[#6d524f]" />
              </div>
            ))}
          </div>
          <Row items={h.rows.edits ?? []} wide={wide} />
        </div>
      );
    case "shipping":
      return (
        <div className={`bg-charcoal text-white flex ${wide ? "items-center justify-between" : "flex-col items-start"} gap-3 ${pad}`}>
          <div className="min-w-0">
            <Edit as="h2" label="Heading" value={shipping.shippingTitle} onChange={(v) => edit.shipping({ shippingTitle: v })} className="font-head font-semibold text-[18px] leading-tight" />
            <Edit as="p" label="Text" value={shipping.shippingText} onChange={(v) => edit.shipping({ shippingText: v })} className="mt-1 text-[12px] leading-[17px] text-white/80" />
          </div>
          <span className="shrink-0 rounded-full border border-white/50 px-4 py-2 text-[12px]">Delivery times</span>
        </div>
      );
    case "sale":
      return row("Shop all", "text-sale");
    default:
      return row();
  }
}

export function Shell({ children, wide }: { children: ReactNode; wide: boolean }) {
  return <div className={`mx-auto bg-background text-ink border border-black/15 overflow-clip transition-[max-width] duration-300 ${wide ? "max-w-full rounded-2xl" : "max-w-[430px] rounded-[28px]"}`}>{children}</div>;
}
