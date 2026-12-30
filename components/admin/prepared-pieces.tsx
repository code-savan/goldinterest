"use client";

import { useState } from "react";
import { Card, GhostButton, PrimaryButton } from "@/components/admin/ui";
import type { Product } from "@/lib/products";

/** Finished pieces that only need the owner's yes: art, photos, sizes and text are already done. */
export function PreparedPieces({ initial, onAdded }: { initial: Product[]; onAdded: () => Promise<void> }) {
  const [pieces, setPieces] = useState(initial);
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  if (!pieces.length) return msg ? <p role="status" className="mb-4 text-[13px] bg-white border border-black/10 rounded-xl px-4 py-3">{msg}</p> : null;

  const all = picked.length === pieces.length;
  const add = async (show: boolean) => {
    if (show && !confirm(`Put ${picked.length} ${picked.length === 1 ? "piece" : "pieces"} on sale now? Shoppers will see them straight away.`)) return;
    setBusy(true);
    setMsg("");
    const res = await fetch("/api/admin/prepared", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids: picked, show }) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setMsg(data.error || "Those pieces could not be added.");
    const added = data.added as string[];
    setPieces((p) => p.filter((x) => !added.includes(x.id)));
    setPicked([]);
    setMsg(`${added.length} added. ${show ? "They are on sale now." : "They are hidden. Check the prices, then press Show."}`);
    await onAdded();
  };

  return (
    <Card className="mb-4 p-4 sm:p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-[15px] font-medium">{pieces.length} ready-made {pieces.length === 1 ? "piece is" : "pieces are"} waiting</div>
          <p className="mt-0.5 text-[13px] leading-5 text-[#6E6E73]">The artwork, photos, sizes and text are done. Pick the ones you want in your shop.</p>
        </div>
        <GhostButton onClick={() => setOpen(!open)} aria-expanded={open}>{open ? "Close" : "Look through them"}</GhostButton>
      </div>
      {msg && <p role="status" className="mt-3 text-[13px]">{msg}</p>}
      {open && (
        <>
          <button type="button" onClick={() => setPicked(all ? [] : pieces.map((p) => p.id))} className="mt-3 min-h-[44px] text-[13px] underline underline-offset-4">{all ? "Clear all" : "Pick all"}</button>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            {pieces.map((p) => {
              const on = picked.includes(p.id);
              return (
                <button key={p.id} type="button" aria-pressed={on} onClick={() => setPicked(on ? picked.filter((x) => x !== p.id) : [...picked, p.id])} className={`text-left rounded-xl border-2 overflow-hidden ${on ? "border-[#131315]" : "border-black/10"}`}>
                  <span className="relative block aspect-[4/5] bg-black/[0.03]">
                    <img src={p.images[0]} alt="" loading="lazy" className="w-full h-full object-cover" />
                    <span className={`absolute top-2 right-2 w-6 h-6 rounded-full border flex items-center justify-center text-[13px] ${on ? "bg-[#131315] text-white border-[#131315]" : "bg-white border-black/20 text-transparent"}`}>✓</span>
                  </span>
                  <span className="block p-2.5">
                    <span className="block text-[13px] leading-[18px] font-medium">{p.name}</span>
                    <span className="block mt-1 text-[12px] text-[#6E6E73]">${p.price.toFixed(2)} suggested</span>
                  </span>
                </button>
              );
            })}
          </div>
          <div className="sticky bottom-0 bg-white pt-4 pb-1 mt-2 flex flex-col sm:flex-row sm:items-center gap-2">
            <PrimaryButton disabled={busy || !picked.length} onClick={() => add(false)}>{busy ? "Adding" : `Add ${picked.length || ""} hidden`}</PrimaryButton>
            <GhostButton disabled={busy || !picked.length} onClick={() => add(true)}>Add and show in shop</GhostButton>
            <span className="text-[12px] text-[#6E6E73]">You can change the price of each one after adding it.</span>
          </div>
        </>
      )}
    </Card>
  );
}
