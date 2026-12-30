"use client";

import { useState } from "react";
import { Card, Field, GhostButton, Group, chipCls, inputCls } from "@/components/admin/ui";
import { COLLECTIONS } from "@/lib/collections";
import type { HomeContent, HomeSlide } from "@/lib/site-content";

const PLACES = [
  ...["unisex", "anime", "gaming", "animals", "concept-art", "women", "getaway", "self-love", "off-duty", "wall-art", "new-arrivals", "bestsellers", "sale"].filter((c) => COLLECTIONS[c]).map((c) => [`/collections/${c}`, COLLECTIONS[c].label] as const),
  ["/collections/all", "Everything"] as const,
];
const FOCUS = [["20% 30%", "Left"], ["50% 30%", "Middle"], ["78% 30%", "Right"]] as const;
const nearest = (f?: string) => { const x = parseInt(f || "50"); return x < 35 ? "20% 30%" : x < 65 ? "50% 30%" : "78% 30%"; };

/** The big banners at the top of the home page, and the delivery message at the bottom. */
export function BannerEditor({ home, onChange, uploadImage }: { home: HomeContent; onChange: (h: HomeContent) => void; uploadImage: (f: File) => Promise<string> }) {
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const patch = (id: string, p: Partial<HomeSlide>) => onChange({ ...home, slides: home.slides.map((s) => (s.id === id ? { ...s, ...p } : s)) });
  const move = (i: number, by: number) => {
    const slides = [...home.slides];
    [slides[i], slides[i + by]] = [slides[i + by], slides[i]];
    onChange({ ...home, slides });
  };
  const add = () => {
    const id = `banner-${Date.now()}`;
    onChange({ ...home, slides: [...home.slides, { id, title: "New banner", text: "", cta: "Shop now", href: "/collections/new-arrivals", image: "", active: false }] });
    setOpen(id);
  };
  const box = "w-11 h-11 shrink-0 inline-flex items-center justify-center border border-black/10 rounded-lg disabled:opacity-30";

  return (
    <>
      <Card className="p-5 mb-4">
        <div className="text-[15px] font-medium">Big banners</div>
        <p className="mt-1 mb-4 text-[13px] leading-5 text-[#6E6E73]">These slide across the top of the home page, in this order. A banner stays out of sight while the collection it opens is empty.</p>
        {err && <p role="alert" className="mb-3 text-[13px] text-red-700">{err}</p>}
        <div className="space-y-2">
          {home.slides.map((s, i) => (
            <div key={s.id} className="border border-black/10 rounded-xl p-3">
              <div className="flex items-center gap-2 sm:gap-3">
                {s.image ? <img src={s.image} alt="" className="w-14 h-14 rounded-lg object-cover shrink-0" style={{ objectPosition: s.focus }} /> : <span className="w-14 h-14 rounded-lg bg-black/[0.05] shrink-0" />}
                <div className="flex-1 min-w-0">
                  <div className="text-[14px] font-medium truncate">{s.title}</div>
                  <div className="text-[12px] text-[#6E6E73]">{s.active ? "Showing" : "Hidden"}</div>
                </div>
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${s.title} up`} className={box}>↑</button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === home.slides.length - 1} aria-label={`Move ${s.title} down`} className={box}>↓</button>
                <button type="button" onClick={() => setOpen(open === s.id ? null : s.id)} aria-expanded={open === s.id} className="min-h-[44px] px-3 text-[13px] font-medium underline underline-offset-4">{open === s.id ? "Done" : "Edit"}</button>
              </div>
              {open === s.id && (
                <div className="mt-4 space-y-4">
                  <Field label="Title"><input value={s.title} onChange={(e) => patch(s.id, { title: e.target.value })} className={inputCls} /></Field>
                  <Field label="Text"><textarea rows={2} value={s.text} onChange={(e) => patch(s.id, { text: e.target.value })} className={inputCls} /></Field>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Field label="Button words"><input value={s.cta} onChange={(e) => patch(s.id, { cta: e.target.value })} className={inputCls} /></Field>
                    <Field label="Button opens">
                      <select value={s.href} onChange={(e) => patch(s.id, { href: e.target.value })} className={inputCls}>
                        {!PLACES.some(([h]) => h === s.href) && <option value={s.href}>{s.href}</option>}
                        {PLACES.map(([h, label]) => <option key={h} value={h}>{label}</option>)}
                      </select>
                    </Field>
                  </div>
                  <Group label="Picture" hint="A wide photo with the person to one side works best.">
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input aria-label="Picture link" value={s.image} onChange={(e) => patch(s.id, { image: e.target.value })} placeholder="Paste a picture link, or upload one" className={inputCls} />
                      <label className="shrink-0 min-h-[44px] px-5 inline-flex items-center justify-center rounded-xl border border-[#131315] text-[13px] font-medium cursor-pointer">
                        {busy ? "Uploading" : "Upload"}
                        <input type="file" accept="image/*" className="sr-only" disabled={busy} onChange={async (e) => {
                          const f = e.target.files?.[0];
                          e.target.value = "";
                          if (!f) return;
                          setBusy(true);
                          setErr("");
                          try { patch(s.id, { image: await uploadImage(f) }); } catch (x) { setErr(x instanceof Error ? x.message : "The upload failed. Try again."); } finally { setBusy(false); }
                        }} />
                      </label>
                    </div>
                  </Group>
                  <Group label="On phones, keep this side of the picture in view">
                    <div className="flex gap-2">{FOCUS.map(([v, label]) => <button key={v} type="button" aria-pressed={nearest(s.focus) === v} onClick={() => patch(s.id, { focus: v })} className={chipCls(nearest(s.focus) === v)}>{label}</button>)}</div>
                  </Group>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" aria-pressed={s.active} onClick={() => patch(s.id, { active: !s.active })} className={chipCls(s.active)}>{s.active ? "Showing on the home page" : "Hidden"}</button>
                    <button type="button" aria-pressed={!!s.women} onClick={() => patch(s.id, { women: !s.women })} className={chipCls(!!s.women)}>Women’s lettering</button>
                    <button type="button" onClick={() => confirm(`Remove the banner “${s.title}”?`) && onChange({ ...home, slides: home.slides.filter((x) => x.id !== s.id) })} className="min-h-[44px] px-4 text-[13px] text-red-700 underline underline-offset-4">Remove banner</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="mt-3"><GhostButton type="button" onClick={add}>Add a banner</GhostButton></div>
      </Card>

      <Card className="p-5 mb-4 space-y-4">
        <div className="text-[15px] font-medium">Delivery message</div>
        <Field label="Heading"><input value={home.shippingTitle} onChange={(e) => onChange({ ...home, shippingTitle: e.target.value })} className={inputCls} /></Field>
        <Field label="Text"><input value={home.shippingText} onChange={(e) => onChange({ ...home, shippingText: e.target.value })} className={inputCls} /></Field>
      </Card>
    </>
  );
}
