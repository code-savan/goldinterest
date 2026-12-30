"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { DealCard, type DealItem } from "@/components/deal-card";
import { CloseIcon } from "@/components/icons";
import { dealRunning, type DealContent } from "@/lib/content";

const KEY = "goldinterest-deal";
const DAY = 86_400_000;
const WAIT: Record<string, number> = { day: DAY, days3: 3 * DAY, week: 7 * DAY, once: Infinity };
type Seen = { stamp: string; at: number; taken?: boolean };

const read = (s: Storage): Seen | null => { try { return JSON.parse(s.getItem(KEY) || "null"); } catch { return null; } };
const mark = (seen: Seen) => { try { localStorage.setItem(KEY, JSON.stringify(seen)); sessionStorage.setItem(KEY, JSON.stringify(seen)); } catch {} };

/** Has this shopper seen enough of this deal for now? Opening the deal counts as done. */
function rested(deal: DealContent): boolean {
  try {
    const last = read(localStorage);
    if (last?.stamp !== deal.stamp) return true;
    if (last.taken) return false;
    if (deal.often === "visit") return read(sessionStorage)?.stamp !== deal.stamp;
    return Date.now() - last.at >= (WAIT[deal.often] ?? DAY);
  } catch {
    return false;
  }
}

export function DealPopup({ deal, items }: { deal: DealContent; items: DealItem[] }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  // Never in the way of paying, and never on top of the product it is about.
  const quiet = /^\/(checkout|cart|account)/.test(path) || (items.length === 1 && path === `/product/${items[0].slug}`);

  useEffect(() => {
    if (quiet || !dealRunning(deal) || !rested(deal)) return;
    let timer = 0;
    const tryOpen = () => {
      // Wait while the bag, the menu or a filter panel is open, or the tab is in the background.
      if (document.body.style.overflow === "hidden" || document.hidden) { timer = window.setTimeout(tryOpen, 3000); return; }
      if (!rested(deal)) return;
      mark({ stamp: deal.stamp, at: Date.now() });
      setOpen(true);
    };
    timer = window.setTimeout(tryOpen, Math.max(1, deal.delay) * 1000);
    return () => window.clearTimeout(timer);
  }, [quiet, deal]);

  const close = useCallback(() => { setShown(false); window.setTimeout(() => setOpen(false), 260); }, []);

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus({ preventScroll: true });
    const frame = requestAnimationFrame(() => setShown(true));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key !== "Tab") return;
      const f = [...(box.current?.querySelectorAll<HTMLElement>("a,button") ?? [])];
      const edge = e.shiftKey ? f[0] : f[f.length - 1];
      if (document.activeElement === edge) { e.preventDefault(); (e.shiftKey ? f[f.length - 1] : f[0])?.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      opener?.focus?.({ preventScroll: true });
    };
  }, [open, close]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center sm:p-6">
      <div onClick={close} className={`absolute inset-0 bg-ink/50 transition-opacity duration-300 ${shown ? "opacity-100" : "opacity-0"}`} />
      <div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-labelledby="deal-title"
        className={`relative w-full sm:max-w-[780px] max-h-[92dvh] overflow-y-auto overscroll-contain bg-blush-soft text-cocoa rounded-t-2xl sm:rounded-2xl safe-pb transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${shown ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0"}`}
      >
        <DealCard
          deal={deal}
          items={items}
          link={(href, className, children, key) => (
            <Link key={key ?? href} href={href} className={className} onClick={() => { mark({ stamp: deal.stamp, at: Date.now(), taken: true }); close(); }}>{children}</Link>
          )}
        />
        <button ref={closeRef} onClick={close} aria-label="Close the special deal" className="absolute top-3 right-3 w-11 h-11 rounded-full bg-white text-ink flex items-center justify-center shadow-sm"><CloseIcon /></button>
      </div>
    </div>
  );
}
