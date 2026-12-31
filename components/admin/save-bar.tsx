"use client";

import type { ReactNode } from "react";
import type { useDraft } from "@/components/admin/use-draft";

/** Title, undo and Save, always in reach at the top of the page. */
export function SaveBar({ title, d, view = "/", done, children }: { title: string; d: Pick<ReturnType<typeof useDraft<object>>, "undo" | "canUndo" | "save" | "changed" | "state" | "error">; view?: string; done?: string; children?: ReactNode }) {
  const word = d.state === "saving" ? "Saving…" : d.state === "error" ? d.error : d.changed ? "Changes not saved yet" : d.state === "saved" ? done ?? "Saved. Shoppers see it now." : "Everything is saved";
  const btn = "min-h-11 px-3 sm:px-4 inline-flex items-center rounded-xl border border-black/15 bg-white text-[14px] font-medium hover:border-[#131315] disabled:opacity-40";
  return (
    <div className="sticky -top-px z-40 -mx-4 sm:-mx-6 lg:-mx-10 px-4 sm:px-6 lg:px-10 py-3 mb-5 bg-[#F3F3F1]/95 backdrop-blur border-b border-black/[0.08]">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex-1 min-w-[88px]">
          <h1 className="text-[19px] sm:text-[22px] leading-7 font-semibold tracking-[-0.01em]">{title}</h1>
          <p role="status" className={`text-[13px] leading-5 ${d.state === "error" ? "text-red-700" : d.changed ? "text-[#8C6A2F] font-medium" : "text-[#6E6E73]"}`}>{word}</p>
        </div>
        {children}
        <button type="button" onClick={d.undo} disabled={!d.canUndo} className={btn}>Undo</button>
        <a href={view} target="_blank" rel="noreferrer" className={`${btn} max-sm:hidden`}>View shop</a>
        <button data-tour="save" type="button" onClick={d.save} disabled={!d.changed || d.state === "saving"} className="min-h-11 px-5 sm:px-6 rounded-xl bg-[#131315] text-white text-[14px] font-medium hover:bg-black disabled:opacity-40">Save</button>
      </div>
    </div>
  );
}
