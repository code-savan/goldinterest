"use client";

import { useRef, useState } from "react";
import type { promos } from "@/db/schema";
import { Card, Field, GhostButton, Group, PageTitle, PrimaryButton, chipCls, inputCls } from "@/components/admin/ui";
import type { OfferContent } from "@/lib/site-content";

type Row = typeof promos.$inferSelect;
type Draft = { id?: string; code: string; kind: string; value: string; usageLimit: string; expiresAt: string; active: boolean };

const BLANK: Draft = { code: "", kind: "percent", value: "", usageLimit: "", expiresAt: "", active: true };
// Letters and numbers that can't be mistaken for each other.
const LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const randomCode = () => `GOLD-${Array.from(crypto.getRandomValues(new Uint32Array(5)), (n) => LETTERS[n % LETTERS.length]).join("")}`;

const day = (d: Date | string) => new Date(d).toLocaleDateString("en-US", { timeZone: "UTC", month: "short", day: "numeric", year: "numeric" });
const amount = (p: { kind: string; value: string | number }) => (p.kind === "fixed" ? `$${Number(p.value).toFixed(2)} off` : `${Number(p.value)}% off`);
const ended = (p: Row) => Boolean(p.expiresAt && new Date(p.expiresAt) < new Date());
const usedUp = (p: Row) => p.usageLimit != null && p.usedCount >= p.usageLimit;

const json = (method: string, body: unknown) => ({ method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

export function PromosManager({ initial, offer: savedOffer }: { initial: Row[]; offer: OfferContent }) {
  const [list, setList] = useState<Row[]>(initial);
  const [draft, setDraft] = useState<Draft>(BLANK);
  const [offer, setOffer] = useState(savedOffer);
  const [text, setText] = useState(savedOffer.text);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const form = useRef<HTMLDivElement>(null);

  const set = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));

  const refresh = async () => {
    const res = await fetch("/api/admin/promos");
    const data = await res.json().catch(() => ({}));
    if (res.ok) setList(data.promos);
  };

  const saveOffer = async (next: OfferContent, done: string) => {
    const res = await fetch("/api/admin/content", json("PUT", { offer: next }));
    if (!res.ok) return setMsg("That didn't save. Try again.");
    setOffer(next);
    setMsg(done);
  };

  const save = async () => {
    const value = Number(draft.value);
    if (!draft.code.trim() || !value) return setMsg("Give the code a name and how much it takes off.");
    if (draft.kind === "percent" && value >= 80 && !confirm(`${value}% off means shoppers pay almost nothing. Save it anyway?`)) return;
    setBusy(true);
    setMsg("");
    const res = await fetch("/api/admin/promos", json(draft.id ? "PUT" : "POST", { ...draft, value }));
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setMsg(data.error || "The code could not be saved.");
    const before = list.find((p) => p.id === draft.id)?.code;
    const code = draft.code.trim().toUpperCase().replace(/\s+/g, "");
    setMsg(draft.id ? `${code} saved.` : `${code} is ready. Shoppers type it at checkout.`);
    if (before && before === offer.code && before !== code) await saveOffer({ ...offer, code }, `${code} saved.`);
    setDraft(BLANK);
    await refresh();
  };

  const toggle = async (row: Row) => {
    const res = await fetch("/api/admin/promos", json("PUT", { ...row, active: !row.active, value: Number(row.value) }));
    if (!res.ok) setMsg((await res.json().catch(() => ({}))).error || "That didn't save. Try again.");
    await refresh();
  };

  const remove = async (row: Row) => {
    if (!confirm(`Delete ${row.code}? This cannot be undone.`)) return;
    await fetch(`/api/admin/promos?id=${row.id}`, { method: "DELETE" });
    if (row.code === offer.code) await saveOffer({ ...offer, code: "" }, `${row.code} deleted.`);
    await refresh();
  };

  const edit = (p: Row) => {
    setDraft({ id: p.id, code: p.code, kind: p.kind, value: String(Number(p.value)), usageLimit: p.usageLimit ? String(p.usageLimit) : "", expiresAt: p.expiresAt ? new Date(p.expiresAt).toISOString().slice(0, 10) : "", active: p.active });
    form.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const btn = "flex-1 sm:flex-none min-h-[44px] inline-flex items-center justify-center text-[12px] font-medium px-4 py-2 rounded-lg border";

  return (
    <div>
      <PageTitle title="Discounts" sub="Make codes shoppers type at checkout. To put a product itself on sale, set its discount under Products." />
      {msg && <div role="status" className="mb-4 text-[13px] bg-white border border-black/10 rounded-xl px-4 py-3">{msg}</div>}

      <div ref={form} className="scroll-mt-20">
        <Card className="p-5 mb-4 space-y-5">
          <div className="text-[15px] font-medium">{draft.id ? `Editing ${draft.code}` : "New discount code"}</div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Group label="Code">
              <div className="flex gap-2">
                <input aria-label="Code" value={draft.code} onChange={(e) => set({ code: e.target.value.toUpperCase() })} placeholder="SUMMER30" autoCapitalize="characters" autoComplete="off" className={inputCls} />
                <GhostButton type="button" onClick={() => set({ code: randomCode() })} className="shrink-0">Make one</GhostButton>
              </div>
            </Group>
            <Group label="How it works">
              <div className="flex gap-2">
                <button type="button" aria-pressed={draft.kind === "percent"} onClick={() => set({ kind: "percent" })} className={`flex-1 ${chipCls(draft.kind === "percent")}`}>Percent off</button>
                <button type="button" aria-pressed={draft.kind === "fixed"} onClick={() => set({ kind: "fixed" })} className={`flex-1 ${chipCls(draft.kind === "fixed")}`}>Dollars off</button>
              </div>
            </Group>
          </div>
          <Group label={draft.kind === "percent" ? "Percent off" : "Dollars off"}>
            <div className="flex flex-wrap gap-2">
              <input aria-label="Amount off" type="number" inputMode="decimal" min="0" value={draft.value} onChange={(e) => set({ value: e.target.value })} placeholder={draft.kind === "percent" ? "30" : "5"} className={`${inputCls} max-w-[120px]`} />
              {(draft.kind === "percent" ? ["10", "15", "20", "30", "50"] : ["5", "10", "20"]).map((n) => (
                <button key={n} type="button" aria-pressed={draft.value === n} onClick={() => set({ value: n })} className={chipCls(draft.value === n)}>{draft.kind === "percent" ? `${n}%` : `$${n}`}</button>
              ))}
            </div>
          </Group>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="How many orders can use it">
              <input type="number" inputMode="numeric" min="1" value={draft.usageLimit} onChange={(e) => set({ usageLimit: e.target.value })} placeholder="No limit" className={inputCls} />
            </Field>
            <Field label="Last day">
              <input type="date" value={draft.expiresAt} onChange={(e) => set({ expiresAt: e.target.value })} className={inputCls} />
            </Field>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <PrimaryButton type="button" onClick={save} disabled={busy}>{busy ? "Saving" : draft.id ? "Save code" : "Create code"}</PrimaryButton>
            {draft.id && <GhostButton type="button" onClick={() => setDraft(BLANK)}>Cancel</GhostButton>}
          </div>
        </Card>
      </div>

      <Card className="mb-4">
        <div className="divide-y divide-black/[0.06]">
          {list.length === 0 && <div className="p-8 text-center text-[13px] text-[#6E6E73]">No discount codes yet. Make your first one above.</div>}
          {list.map((p) => {
            const works = p.active && !ended(p) && !usedUp(p);
            const shown = offer.code === p.code;
            return (
              <div key={p.id} className="flex flex-col lg:flex-row lg:items-center gap-3 p-4">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-medium text-[15px]">{p.code}</span>
                    <span className="text-[14px]">{amount(p)}</span>
                    {!works && <span className="text-[12px] px-2 py-0.5 rounded-full bg-black/[0.06] text-[#55555A]">{!p.active ? "Off" : ended(p) ? "Ended" : "Used up"}</span>}
                    {shown && works && <span className="text-[12px] px-2 py-0.5 rounded-full bg-[#D9F0DF] text-[#1E7A3C]">Showing in the shop</span>}
                  </div>
                  <div className="mt-1 text-[13px] text-[#6E6E73]">
                    Used {p.usedCount}{p.usageLimit ? ` of ${p.usageLimit}` : p.usedCount === 1 ? " time" : " times"}
                    {p.expiresAt ? ` · last day ${day(p.expiresAt)}` : " · no end date"}
                  </div>
                  {p.kind === "percent" && Number(p.value) >= 80 && works && <p className="mt-1.5 text-[13px] text-[#A8483B]">Anyone with this code pays almost nothing. Switch it off if you didn’t mean that.</p>}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button disabled={!works && !shown} onClick={() => saveOffer(shown ? { ...offer, code: "" } : { code: p.code, text }, shown ? "The coupon strip is off." : `${p.code} now shows at the top of the shop.`)} className={`${btn} ${shown ? "bg-[#131315] text-white border-[#131315]" : "border-black/10"} disabled:opacity-40`}>{shown ? "Stop showing" : "Show in the shop"}</button>
                  <button onClick={() => edit(p)} className={`${btn} border-black/10`}>Edit</button>
                  <button onClick={() => toggle(p)} className={`${btn} border-black/10`}>{p.active ? "Switch off" : "Switch on"}</button>
                  <button onClick={() => remove(p)} className={`${btn} border-red-200 text-red-700`}>Delete</button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <Card className="p-5">
        <div className="text-[15px] font-medium">Words beside the coupon</div>
        <p className="mt-1 mb-3 text-[13px] leading-5 text-[#6E6E73]">The shop writes the discount and the code for you. Add a short line if you like, such as “your first order”.</p>
        <div className="flex flex-col sm:flex-row gap-2">
          <input aria-label="Words beside the coupon" value={text} maxLength={60} onChange={(e) => setText(e.target.value)} placeholder="your order" className={inputCls} />
          <GhostButton type="button" onClick={() => saveOffer({ ...offer, text }, "Saved.")} className="shrink-0">Save words</GhostButton>
        </div>
      </Card>
    </div>
  );
}
