"use client";

import { useState } from "react";
import { CardsPanel, FooterPanel, ICON_BTN } from "@/components/admin/home-panels";
import { SaveBar } from "@/components/admin/save-bar";
import { SortList } from "@/components/admin/sortable";
import { Card, Field, GhostButton, chipCls, inputCls } from "@/components/admin/ui";
import { put, useDraft } from "@/components/admin/use-draft";
import type { CardContent, ContactContent, FaqContent, FooterContent, LayoutContent, PagesContent, SocialsContent } from "@/lib/content";
import type { HomeCard } from "@/lib/home";

type Entry = { id: string; h: string; t: string };
type Draft = { faq: Entry[]; contact: ContactContent; socials: SocialsContent; footer: FooterContent; layout: LayoutContent; about: PagesContent["about"]; shipping: Entry[]; returns: Entry[] };
const keyed = (l: { h: string; t: string }[]): Entry[] => l.map(({ h, t }, i) => ({ id: `e${i}`, h, t }));
const plain = (l: Entry[]) => l.filter((e) => e.h.trim() || e.t.trim()).map(({ h, t }) => ({ h, t }));

const TABS = [["faq", "Questions", "/help"], ["contact", "Contact and footer", "/contact"], ["collections", "Collections", "/collections/unisex"], ["about", "About", "/about"], ["shipping", "Shipping", "/shipping"], ["returns", "Returns", "/returns"]] as const;

export function WordsManager({ faq, pages, cards, ...rest }: { faq: FaqContent; pages: PagesContent; cards: HomeCard[] } & Pick<Draft, "contact" | "socials" | "footer" | "layout">) {
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("faq");
  const d = useDraft<Draft>({ faq: keyed(faq.items.map((i) => ({ h: i.q, t: i.a }))), about: pages.about, shipping: keyed(pages.shipping), returns: keyed(pages.returns), ...rest }, async (c, all) => {
    const body: Record<string, unknown> = {};
    for (const k of ["contact", "socials", "footer", "layout"] as const) if (c[k]) body[k] = c[k];
    if (c.faq) body.faq = { ...faq, items: plain(all.faq).map((e) => ({ q: e.h, a: e.t })) };
    if (c.about || c.shipping || c.returns) body.pages = { about: all.about, shipping: plain(all.shipping), returns: plain(all.returns) };
    await put("/api/admin/content", body);
  });
  const { draft, change } = d;
  const card = (slug: string, p: CardContent) => change({ layout: { ...draft.layout, cards: { ...draft.layout.cards, [slug]: { ...draft.layout.cards[slug], ...p } } } }, `card-${slug}-${Object.keys(p)}`);

  return (
    <div>
      <SaveBar title="Words and pages" d={d} view={TABS.find(([t]) => t === tab)![2]} />
      <div data-tour="words-tabs" className="flex gap-2 mb-5 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
        {TABS.map(([id, label]) => <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)} className={`shrink-0 ${chipCls(tab === id)}`}>{label}</button>)}
      </div>
      <Card className="p-4 sm:p-6 max-w-[820px]">
        {tab === "faq" && <Entries key="faq" list={draft.faq} onChange={(v) => change({ faq: v })} head="Question" body="Answer" add="Add a question" />}
        {tab === "contact" && <FooterPanel footer={draft.footer} contact={draft.contact} socials={draft.socials} onFooter={(footer) => change({ footer })} onContact={(contact) => change({ contact })} onSocials={(socials) => change({ socials })} />}
        {tab === "collections" && <CardsPanel cards={cards} own={draft.layout.cards} onChange={card} />}
        {tab === "about" && (
          <div className="space-y-4">
            <Field label="Heading"><input value={draft.about.title} onChange={(e) => change({ about: { ...draft.about, title: e.target.value } })} className={inputCls} /></Field>
            <Field label="Text"><textarea rows={12} value={draft.about.text} onChange={(e) => change({ about: { ...draft.about, text: e.target.value } })} className={`${inputCls} leading-6`} /></Field>
            <p className="text-[13px] text-[#6E6E73]">Leave an empty line to start a new paragraph.</p>
          </div>
        )}
        {(tab === "shipping" || tab === "returns") && (
          <>
            <Entries key={tab} list={draft[tab]} onChange={(v) => change({ [tab]: v })} head="Heading" body="Text" add="Add a part" />
            <p className="mt-5 text-[13px] leading-5 text-[#6E6E73]">Leave an empty line for a new paragraph. Start lines with “- ” for a list. Write {"{email}"} for your support email{tab === "shipping" && <> and {"{times}"} on its own line for the delivery table</>}.</p>
          </>
        )}
      </Card>
    </div>
  );
}

function Entries({ list, onChange, head, body, add }: { list: Entry[]; onChange: (l: Entry[]) => void; head: string; body: string; add: string }) {
  const [open, setOpen] = useState<string | null>(null);
  const get = (id: string) => list.find((e) => e.id === id)!;
  const set = (id: string, p: Partial<Entry>) => onChange(list.map((e) => (e.id === id ? { ...e, ...p } : e)));
  return (
    <div className="space-y-3">
      <SortList ids={list.map((e) => e.id)} onChange={(ids) => onChange(ids.map(get))} label={(id) => get(id).h || head} className="space-y-2">
        {(id, handle) => (
          <div className="border border-black/10 bg-white rounded-xl">
            <div className="flex items-center gap-1 pr-1.5">
              {handle}
              <button type="button" onClick={() => setOpen(open === id ? null : id)} aria-expanded={open === id} className="flex-1 min-w-0 min-h-[52px] py-2 text-left text-[14px] leading-5 font-medium">{get(id).h || `New ${head.toLowerCase()}`}</button>
              <button type="button" onClick={() => onChange(list.filter((e) => e.id !== id))} aria-label={`Remove ${get(id).h || head}`} className={ICON_BTN}>✕</button>
            </div>
            {open === id && (
              <div className="p-3.5 pt-2 space-y-3 border-t border-black/[0.07]">
                <Field label={head}><input value={get(id).h} onChange={(e) => set(id, { h: e.target.value })} className={inputCls} /></Field>
                <Field label={body}><textarea rows={7} value={get(id).t} onChange={(e) => set(id, { t: e.target.value })} className={`${inputCls} leading-6`} /></Field>
              </div>
            )}
          </div>
        )}
      </SortList>
      <GhostButton type="button" onClick={() => { const id = `n${Date.now()}`; onChange([...list, { id, h: "", t: "" }]); setOpen(id); }}>{add}</GhostButton>
    </div>
  );
}
