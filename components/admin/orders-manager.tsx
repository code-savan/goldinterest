"use client";

import { useMemo, useState } from "react";
import type { OrderItem, orders } from "@/db/schema";
import { Card, PageTitle, StatusBadge, chipCls, inputCls } from "@/components/admin/ui";

type Row = typeof orders.$inferSelect;
const VIEWS: [string, string, string[]][] = [
  ["all", "All", []],
  ["new", "New", ["paid"]],
  ["preparing", "Preparing", ["preparing"]],
  ["shipped", "Shipped", ["shipped"]],
  ["delivered", "Delivered", ["delivered"]],
  ["unpaid", "Not paid", ["pending", "failed"]],
  ["closed", "Refunded or cancelled", ["refunded", "cancelled"]],
];
const STATUSES = ["pending", "paid", "preparing", "shipped", "delivered", "failed", "refunded", "cancelled"];
const NEXT: Record<string, [string, string]> = { paid: ["preparing", "Start preparing"], preparing: ["shipped", "Mark as shipped"], shipped: ["delivered", "Mark as delivered"] };
const usd = (n: unknown) => `$${Number(n).toFixed(2)}`;
const when = (d: Date | string | null) => (d ? new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }) : "");

export function OrdersManager({ initial, start }: { initial: Row[]; start?: string }) {
  const [list, setList] = useState<Row[]>(initial);
  const [view, setView] = useState(VIEWS.some(([v]) => v === start) ? start! : "all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState<{ id: string; text: string; bad?: boolean } | null>(null);

  const inView = (o: Row, v: string) => v === "all" || VIEWS.find(([x]) => x === v)![2].includes(o.status);
  const shown = useMemo(() => {
    const words = q.trim().toLowerCase();
    return list.filter((o) => inView(o, view) && (!words || [o.id, o.name, o.email, o.city, o.country, ...((o.items as OrderItem[]) ?? []).map((i) => i.name)].join(" ").toLowerCase().includes(words)));
  }, [list, view, q]);

  const setStatus = async (o: Row, status: string) => {
    setBusy(o.id);
    setNote(null);
    const res = await fetch("/api/admin/orders", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: o.id, status }) }).catch(() => null);
    setBusy(null);
    if (!res?.ok) return setNote({ id: o.id, text: "The status did not change. Check your internet and try again.", bad: true });
    setList((l) => l.map((x) => (x.id === o.id ? { ...x, status } : x)));
    setNote({ id: o.id, text: `Now ${status}.` });
  };
  const copy = async (o: Row) => {
    try {
      await navigator.clipboard.writeText([o.name, o.address, `${o.city} ${o.zip}`, o.country].join("\n"));
      setNote({ id: o.id, text: "Address copied." });
    } catch {
      setNote({ id: o.id, text: "Copying is blocked in this browser. Select the address and copy it by hand.", bad: true });
    }
  };
  const label = "text-[13px] font-medium text-[#6E6E73]";
  const btn = "min-h-11 px-4 rounded-xl border border-black/15 bg-white text-[14px] font-medium hover:border-[#131315] disabled:opacity-50";

  return (
    <div>
      <PageTitle title="Orders" sub="Paid orders arrive here by themselves. Times are in UTC." />
      <div data-tour="order-search" className="mb-3"><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email, order number or product" aria-label="Search orders" className={inputCls} /></div>
      <div data-tour="order-views" className="flex gap-2 mb-4 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
        {VIEWS.map(([v, name]) => <button key={v} onClick={() => setView(v)} aria-pressed={view === v} className={`shrink-0 ${chipCls(view === v)}`}>{name} <span className={view === v ? "text-white/70" : "text-[#6E6E73]"}>{list.filter((o) => inView(o, v)).length}</span></button>)}
      </div>
      <Card>
        <div className="divide-y divide-black/[0.06]">
          {shown.length === 0 && <p className="px-6 py-12 text-center text-[14px] text-[#6E6E73]">{list.length === 0 ? "No orders yet. The first one will appear here as soon as someone pays." : q ? `No order matches “${q}”.` : "No orders here right now."}</p>}
          {shown.map((o, n) => {
            const items = (o.items as OrderItem[]) ?? [];
            const expanded = open === o.id, next = NEXT[o.status], count = items.reduce((a, i) => a + i.quantity, 0);
            return (
              <div key={o.id} data-tour={n === 0 ? "order-row" : undefined}>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 p-3 sm:p-4">
                  <button onClick={() => setOpen(expanded ? null : o.id)} aria-expanded={expanded} className="flex-1 min-w-[220px] flex items-center gap-3 text-left">
                    <span className="relative w-12 h-14 shrink-0 rounded-lg overflow-hidden bg-black/[0.06]">{items[0]?.image && <img src={items[0].image} alt="" className="w-full h-full object-cover" />}</span>
                    <span className="min-w-0">
                      <span className="block text-[15px] font-medium truncate">{o.name || o.email}</span>
                      <span className="block text-[13px] leading-[18px] text-[#6E6E73] truncate">{items[0]?.name}{items.length > 1 && ` and ${items.length - 1} more`}</span>
                      <span className="block text-[13px] leading-[18px] text-[#6E6E73]">{when(o.createdAt)}, {count} {count === 1 ? "item" : "items"}</span>
                    </span>
                  </button>
                  <strong className="text-[15px] font-semibold tabular-nums">{usd(o.total)}</strong>
                  <StatusBadge status={o.status} />
                  {next && <button disabled={busy === o.id} onClick={() => setStatus(o, next[0])} className={btn}>{busy === o.id ? "Saving…" : next[1]}</button>}
                </div>
                {note?.id === o.id && <p role="status" className={`px-4 pb-3 text-[13px] ${note.bad ? "text-red-700" : "text-[#1E7A3C]"}`}>{note.text}</p>}
                {expanded && (
                  <div className="px-4 py-5 grid md:grid-cols-2 gap-6 bg-[#F7F7F5] border-t border-black/[0.07] text-[14px] leading-6">
                    <div className="space-y-3">
                      {items.map((it, i) => (
                        <div key={i} className="flex items-center gap-3">
                          {it.image && <img src={it.image} alt="" className="w-14 h-16 rounded-lg object-cover shrink-0" />}
                          <div className="flex-1 min-w-0"><div className="font-medium">{it.name}</div><div className="text-[13px] text-[#55555A]">{[it.color, it.size && `Size ${it.size}`, `Quantity ${it.quantity}`].filter(Boolean).join(", ")}</div></div>
                          <div className="tabular-nums">{usd(it.price * it.quantity)}</div>
                        </div>
                      ))}
                      <dl className="pt-3 border-t border-black/10 grid grid-cols-[1fr_auto] gap-x-4">
                        <dt>Subtotal</dt><dd className="tabular-nums">{usd(o.subtotal)}</dd>
                        {Number(o.discount) > 0 && <><dt>Discount{o.promoCode && ` (${o.promoCode})`}</dt><dd className="tabular-nums">−{usd(o.discount)}</dd></>}
                        <dt className="font-semibold">Total</dt><dd className="font-semibold tabular-nums">{usd(o.total)} {o.currency}</dd>
                      </dl>
                    </div>
                    <div className="space-y-4">
                      <div><h3 className={label}>Send to</h3><p>{o.name}<br />{o.address}<br />{o.city} {o.zip}<br />{o.country}</p></div>
                      <div className="flex flex-wrap gap-2"><button onClick={() => copy(o)} className={btn}>Copy address</button><a href={`mailto:${o.email}?subject=${encodeURIComponent(`Your Gold Interest order ${o.id.slice(0, 8)}`)}`} className={`${btn} inline-flex items-center`}>Email customer</a></div>
                      <label className="block"><span className={label}>Status</span><select value={o.status} disabled={busy === o.id} onChange={(e) => setStatus(o, e.target.value)} className={`mt-1 ${inputCls}`}>{STATUSES.map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}</select></label>
                      <p className="text-[13px] leading-5 text-[#6E6E73] break-words">Order {o.id.slice(0, 8)}, {o.email}<br />{o.whopPaymentId ? `Paid with Whop, ${o.whopPaymentId}` : "No Whop payment recorded"}</p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
