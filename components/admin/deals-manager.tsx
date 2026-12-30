"use client";

import { useEffect, useRef, useState } from "react";
import { DealCard } from "@/components/deal-card";
import { ProductPicker } from "@/components/admin/home-panels";
import { SaveBar } from "@/components/admin/save-bar";
import { Card, Field, GhostButton, Group, chipCls, inputCls } from "@/components/admin/ui";
import { put, useDraft } from "@/components/admin/use-draft";
import { DEAL_MAX, dealRunning, type DealContent, type DealOften } from "@/lib/content";
import { percentOff } from "@/lib/pricing";
import type { Product } from "@/lib/products";

const OFTEN: [DealOften, string][] = [["day", "Once a day"], ["visit", "Every visit"], ["days3", "Every 3 days"], ["week", "Once a week"], ["once", "Only once"]];
const DELAYS: [number, string][] = [[3, "3 seconds"], [6, "6 seconds"], [15, "15 seconds"], [30, "30 seconds"]];

export function DealsManager({ initial, products: start, add }: { initial: DealContent; products: Product[]; add?: string }) {
  const [products, setProducts] = useState(start);
  const stamp = useRef(initial.stamp);
  const live = useRef(initial);
  const [again, setAgain] = useState(false);
  const [percent, setPercent] = useState("");
  const [sale, setSale] = useState({ busy: false, text: "", bad: false });
  const known = (ids: string[]) => ids.filter((id) => products.some((p) => p.id === id));

  const d = useDraft<DealContent>(initial, async (_, all) => {
    // A new deal, or one switched back on, is shown again to people who closed the last one.
    const fresh = again || !stamp.current || (all.on && !live.current.on) || known(all.productIds).join() !== known(live.current.productIds).join();
    const next = { ...all, productIds: known(all.productIds), stamp: fresh ? String(Date.now()) : stamp.current };
    await put("/api/admin/content", { deal: next });
    stamp.current = next.stamp;
    live.current = next;
    setAgain(false);
  });
  const { draft, change } = d;
  const items = known(draft.productIds).slice(0, DEAL_MAX).map((id) => products.find((p) => p.id === id)!);
  const ended = !dealRunning(draft);
  const onSale = items.filter((p) => percentOff(p) > 0);

  // Arriving from the "Special deal" button on a product.
  const added = useRef(false);
  useEffect(() => {
    if (added.current || !add || !start.some((p) => p.id === add)) return;
    added.current = true;
    if (!initial.on || !initial.productIds.includes(add)) change({ productIds: [add, ...initial.productIds.filter((id) => id !== add && start.some((p) => p.id === id))].slice(0, DEAL_MAX), on: true });
  }, [add, start, initial, change]);

  const reprice = async (action: "discount" | "end-sale") => {
    setSale({ busy: true, text: "", bad: false });
    try {
      const res = await fetch("/api/admin/products/bulk", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids: items.map((p) => p.id), action, percent: Number(percent) }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error);
      const rows = data.products as { id: string; price: number; oldPrice: number | null }[];
      setProducts((l) => l.map((p) => { const r = rows.find((x) => x.id === p.id); return r ? { ...p, price: Number(r.price), oldPrice: r.oldPrice == null ? undefined : Number(r.oldPrice) } : p; }));
      setSale({ busy: false, text: action === "discount" ? "The new prices are live on the shop." : "Back to normal prices on the shop.", bad: false });
    } catch (e) {
      setSale({ busy: false, text: (e instanceof Error && e.message) || "The prices did not change. Try again.", bad: true });
    }
  };

  const state = !draft.on ? "Off. Shoppers do not see it." : !items.length ? "Pick a product first. Nothing shows until you do." : ended ? "The last day has passed, so shoppers do not see it." : d.changed ? "It will show once you save." : "On. Shoppers see it now.";

  return (
    <div>
      <SaveBar title="Special deal" d={d} />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,400px)] items-start">
        <div className="space-y-5">
          <div data-tour="deal-on">
            <Card className="p-4 sm:p-5 flex items-center gap-4">
              <div className="flex-1 min-w-0"><h2 className="text-[16px] font-semibold">Pop-up</h2><p className="text-[13px] leading-5 text-[#6E6E73]">{state}</p></div>
              <button type="button" role="switch" aria-checked={draft.on} aria-label="Show the special deal pop-up" onClick={() => change({ on: !draft.on }, `on-${draft.on}`)} className={`relative w-[60px] h-9 rounded-full transition-colors shrink-0 ${draft.on ? "bg-[#1E7A3C]" : "bg-black/20"}`}>
                <span className={`absolute left-1 top-1 w-7 h-7 rounded-full bg-white shadow transition-transform ${draft.on ? "translate-x-6" : ""}`} />
              </button>
            </Card>
          </div>
          <div data-tour="deal-products">
            <Card className="p-4 sm:p-5">
              <h2 className="text-[16px] font-semibold">Products in the deal</h2>
              <p className="mt-0.5 mb-4 text-[13px] leading-5 text-[#6E6E73]">One product gets a large pop-up. You can add up to {DEAL_MAX}.</p>
              <ProductPicker pool={products} ids={draft.productIds} max={DEAL_MAX} onChange={(productIds) => change({ productIds })} hint={(p) => (percentOff(p) ? `$${p.price.toFixed(2)}, ${percentOff(p)}% off` : `$${p.price.toFixed(2)}, normal price`)} />
            </Card>
          </div>
          {items.length > 0 && (
            <Card className="p-4 sm:p-5">
              <h2 className="text-[16px] font-semibold">Lower the price</h2>
              <p className="mt-0.5 text-[13px] leading-5 text-[#6E6E73]">This changes the real price across the shop as soon as you press the button. It does not wait for Save.</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <input type="number" inputMode="numeric" min="1" max="90" value={percent} onChange={(e) => setPercent(e.target.value)} placeholder="20" aria-label="Discount in percent" className={`${inputCls} !w-24`} />
                <GhostButton type="button" disabled={!(Number(percent) >= 1 && Number(percent) <= 90) || sale.busy} onClick={() => reprice("discount")}>{percent ? `Take ${percent}% off now` : "Take a percentage off"}</GhostButton>
                {onSale.length > 0 && <GhostButton type="button" disabled={sale.busy} onClick={() => reprice("end-sale")}>Back to normal price</GhostButton>}
              </div>
              <p role="status" className={`mt-2 text-[13px] ${sale.bad ? "text-red-700" : "text-[#1E7A3C]"}`}>{sale.text}</p>
            </Card>
          )}
          <Card className="p-4 sm:p-5 space-y-4">
            <h2 className="text-[16px] font-semibold">Words</h2>
            <Field label="Title"><input value={draft.kicker} maxLength={40} onChange={(e) => change({ kicker: e.target.value })} className={inputCls} /></Field>
            <Field label="Short text (optional)"><textarea rows={2} maxLength={160} value={draft.text} onChange={(e) => change({ text: e.target.value })} className={inputCls} /></Field>
            {items.length < 2 && <Field label="Button"><input value={draft.cta} maxLength={30} onChange={(e) => change({ cta: e.target.value })} className={inputCls} /></Field>}
          </Card>
          <div data-tour="deal-often">
            <Card className="p-4 sm:p-5 space-y-5">
              <h2 className="text-[16px] font-semibold">When it appears</h2>
              <Group label="How often for each shopper" hint="It stops for anyone who opens the deal, and never appears in the bag or at checkout."><div className="flex flex-wrap gap-2">{OFTEN.map(([v, l]) => <button key={v} type="button" aria-pressed={draft.often === v} onClick={() => change({ often: v })} className={chipCls(draft.often === v)}>{l}</button>)}</div></Group>
              <Group label="Time on the shop before it opens"><div className="flex flex-wrap gap-2">{DELAYS.map(([v, l]) => <button key={v} type="button" aria-pressed={draft.delay === v} onClick={() => change({ delay: v })} className={chipCls(draft.delay === v)}>{l}</button>)}</div></Group>
              <div>
                <Field label="Last day (optional)"><input type="date" value={draft.endsAt} onChange={(e) => change({ endsAt: e.target.value })} className={inputCls} /></Field>
                {draft.endsAt && <p className="mt-2 text-[13px] leading-5 text-[#6E6E73]">The pop-up stops after this day. The product price stays as it is until you change it.</p>}
              </div>
              {initial.stamp && <label className="flex items-center gap-3 min-h-11 text-[14px]"><input type="checkbox" checked={again} onChange={(e) => { setAgain(e.target.checked); change({ stamp: e.target.checked ? "again" : initial.stamp }, "again"); }} className="w-5 h-5 accent-[#131315]" />Show it again to people who already saw it</label>}
            </Card>
          </div>
        </div>

        <div data-tour="deal-preview" className="lg:sticky lg:top-[92px]">
          <h2 className="mb-2 text-[14px] font-medium">What shoppers see</h2>
          {items.length ? (
            <div className="relative rounded-2xl overflow-hidden bg-blush-soft text-cocoa border border-black/10">
              <DealCard deal={draft} items={items.map((p) => ({ id: p.id, slug: p.slug, name: p.name, image: p.images[0], price: p.price, oldPrice: p.oldPrice }))} narrow link={(href, cls, children, key) => <span key={key ?? href} className={cls}>{children}</span>} />
              <span aria-hidden="true" className="absolute top-3 right-3 w-11 h-11 rounded-full bg-white flex items-center justify-center">✕</span>
            </div>
          ) : <p className="rounded-2xl border border-dashed border-black/25 px-5 py-14 text-center text-[14px] leading-5 text-[#6E6E73]">Add a product and the pop-up appears here.</p>}
          {items.length > 0 && onSale.length === 0 && <p className="mt-3 text-[13px] leading-5 text-[#6E6E73]">{items.length > 1 ? "These are" : "This is"} at the normal price, so no discount shows. Use “Lower the price” to make it a real deal.</p>}
        </div>
      </div>
    </div>
  );
}
