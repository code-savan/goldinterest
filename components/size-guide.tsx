"use client";

import { useEffect, useRef, useState } from "react";
import { formatBody, formatMeasure, type Garment } from "@/lib/garments";
import { CloseIcon } from "./icons";

const PAPER = [["A3", "29.7 × 42.0 cm", "11.7 × 16.5 in"], ["A2", "42.0 × 59.4 cm", "16.5 × 23.4 in"], ["A1", "59.4 × 84.1 cm", "23.4 × 33.1 in"], ["40×50", "40 × 50 cm", "15.7 × 19.7 in"], ["50×70", "50 × 70 cm", "19.7 × 27.6 in"]];
const flat = (s: string) => s.toLowerCase().replace(/[^a-z0-9×x]/g, "").replace("x", "×");

export function SizeGuide({ garment, sizes, open, onClose }: { garment?: Garment; sizes: string[]; open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [unit, setUnit] = useState<"in" | "cm">("in");

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const paper = PAPER.filter(([n]) => sizes.some((s) => flat(s).includes(flat(n))));
  const hasBody = garment?.rows.some((r) => r.body);

  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} aria-labelledby="size-guide-title" className="m-auto max-sm:mb-0 max-sm:max-w-none w-full sm:max-w-[620px] max-h-[88dvh] bg-background text-ink p-0 backdrop:bg-black/45">
      <div className="p-5 sm:p-7 pb-[max(20px,env(safe-area-inset-bottom))]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="size-guide-title" className="font-head font-semibold text-[22px]">Size guide</h2>
            {garment && <p className="mt-1 text-[14px] text-muted">{garment.name}. {garment.fit}.</p>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close size guide" className="w-11 h-11 -mt-1.5 -mr-2 flex items-center justify-center"><CloseIcon /></button>
        </div>
        {garment ? (
          <>
            <div role="group" aria-label="Units" className="mt-5 inline-flex border border-charcoal">
              {(["in", "cm"] as const).map((u) => (<button key={u} type="button" aria-pressed={unit === u} onClick={() => setUnit(u)} className={`h-11 px-5 text-[14px] ${unit === u ? "bg-charcoal text-white" : ""}`}>{u === "in" ? "Inches" : "Centimetres"}</button>))}
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-[14px] tabular-nums">
                <thead><tr className="text-left text-muted border-b border-[#D6CFC6]"><th scope="col" className="py-2.5 pr-4 font-medium">Size</th>{garment.columns.map((c) => <th key={c} scope="col" className="py-2.5 pr-4 font-medium">{c}</th>)}{hasBody && <th scope="col" className="py-2.5 font-medium">Fits chest</th>}</tr></thead>
                <tbody>{garment.rows.map((r) => (<tr key={r.size} className="border-b border-[#E8E4DE]"><th scope="row" className="py-2.5 pr-4 text-left font-semibold">{r.size}</th>{r.values.map((v, i) => <td key={i} className="py-2.5 pr-4">{formatMeasure(v, unit)}</td>)}{hasBody && <td className="py-2.5">{r.body ? formatBody(r.body, unit) : ""}</td>}</tr>))}</tbody>
              </table>
            </div>
            <p className="mt-4 text-[14px] leading-6 text-muted">Garments are measured laid flat, so double the width to compare with your own chest. {garment.tolerance}{garment.fitNote ? ` ${garment.fitNote}` : ""}</p>
          </>
        ) : paper.length ? (
          <table className="mt-5 w-full text-[14px] tabular-nums">
            <thead><tr className="text-left text-muted border-b border-[#D6CFC6]"><th scope="col" className="py-2.5 font-medium">Size</th><th scope="col" className="py-2.5 font-medium">Centimetres</th><th scope="col" className="py-2.5 font-medium">Inches</th></tr></thead>
            <tbody>{paper.map(([n, cm, inch]) => (<tr key={n} className="border-b border-[#E8E4DE]"><th scope="row" className="py-2.5 text-left font-semibold">{n}</th><td>{cm}</td><td>{inch}</td></tr>))}</tbody>
          </table>
        ) : null}
      </div>
    </dialog>
  );
}

export const paperSizes = (sizes: string[]) => PAPER.some(([n]) => sizes.some((s) => flat(s).includes(flat(n))));
