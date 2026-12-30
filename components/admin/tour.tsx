"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { TOURS } from "@/components/admin/tour-steps";

const KEY = "gold-admin-guide-v1";
type Memory = { seen: string[]; skipped?: boolean };
const memory = (): Memory => { try { return { seen: [], ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return { seen: [], skipped: true }; } };
const remember = (m: Memory) => { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch {} };

/** The part of the page a step points at. Phones and computers can each have their own copy; only the visible one counts. */
const find = (name: string) => [...document.querySelectorAll<HTMLElement>(`[data-tour="${name}"]`)].find((el) => el.getClientRects().length > 0 && el.getBoundingClientRect().width > 0 && !el.closest("[aria-hidden=true]"));

/** Walks the owner round a page the first time it is opened on this device. Skipping stops every guide; "Show me around" brings it back. */
export function Tour({ path }: { path: string }) {
  const steps = TOURS[path];
  const [at, setAt] = useState<number | null>(null);
  const [rect, setRect] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [list, setList] = useState<typeof steps>([]);
  const next = useRef<HTMLButtonElement>(null);

  const start = useCallback(() => {
    const here = (steps ?? []).filter((s) => find(s.at));
    if (!here.length) return;
    setList(here);
    setAt(0);
  }, [steps]);

  useEffect(() => {
    const m = memory();
    const timer = !m.skipped && !m.seen.includes(path) ? window.setTimeout(start, 900) : 0;
    window.addEventListener("admin-guide", start);
    return () => { window.clearTimeout(timer); window.removeEventListener("admin-guide", start); setAt(null); };
  }, [path, start]);

  const finish = useCallback((skipped: boolean) => {
    const m = memory();
    remember({ seen: [...new Set([...m.seen, path])], skipped: skipped || m.skipped });
    setAt(null);
  }, [path]);

  const step = at == null ? undefined : list[at];

  // Bring the part into view, then keep the frame on it while the page scrolls.
  useEffect(() => {
    if (!step) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = find(step.at);
    el?.scrollIntoView({ block: el.offsetHeight > innerHeight * 0.55 ? "start" : "center", behavior: calm ? "instant" : "smooth" });
    next.current?.focus({ preventScroll: true });
    let frame = 0, last = "";
    const follow = () => {
      const r = find(step.at)?.getBoundingClientRect();
      if (r) {
        const x = Math.max(6, r.left - 6), y = Math.max(6, r.top - 6);
        const box = { x, y, w: Math.min(innerWidth - 6, r.right + 6) - x, h: Math.max(24, Math.min(innerHeight * 0.62, r.bottom + 6 - y)) };
        const now = JSON.stringify(box);
        if (now !== last) { last = now; setRect(box); }
      }
      frame = requestAnimationFrame(follow);
    };
    follow();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") finish(true); };
    window.addEventListener("keydown", onKey);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("keydown", onKey); };
  }, [step, finish]);

  if (at == null || !step || !rect) return null;
  const last = at === list.length - 1;
  const W = Math.min(340, innerWidth - 24), H = 230;
  const below = rect.y + rect.h + 12, above = rect.y - H - 12;
  const side = rect.x + rect.w + 12 + W < innerWidth ? rect.x + rect.w + 12 : rect.x - W - 12 > 0 ? rect.x - W - 12 : null;
  const pos = below + H < innerHeight ? { top: below, left: rect.x }
    : above > 0 ? { bottom: innerHeight - rect.y + 12, left: rect.x }
    : side != null ? { top: Math.min(rect.y, innerHeight - H - 12), left: side }
    : { bottom: 12, left: 12 };
  const left = Math.max(12, Math.min(pos.left, innerWidth - W - 12));

  return (
    <div className="fixed inset-0 z-[100]">
      <div className="absolute rounded-xl ring-2 ring-[#C9A96E] shadow-[0_0_0_9999px_rgba(14,14,16,0.62)] pointer-events-none" style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h }} />
      <div role="dialog" aria-modal="true" aria-labelledby="guide-title" aria-describedby="guide-text" className="absolute bg-white rounded-2xl p-5 shadow-2xl" style={{ ...pos, left, width: W }}>
        <p className="text-[13px] text-[#6E6E73]">{at + 1} of {list.length}</p>
        <h2 id="guide-title" className="mt-1 text-[18px] leading-6 font-semibold">{step.title}</h2>
        <p id="guide-text" className="mt-1.5 text-[14px] leading-[21px] text-[#45454A]">{step.text}</p>
        <div className="mt-4 flex items-center gap-2">
          {!last && <button type="button" onClick={() => finish(true)} className="min-h-11 pr-2 text-[14px] text-[#6E6E73] underline underline-offset-4">Skip</button>}
          <span className="flex-1" />
          {at > 0 && <button type="button" onClick={() => setAt(at - 1)} className="min-h-11 px-4 rounded-xl border border-black/15 text-[14px] font-medium">Back</button>}
          <button ref={next} type="button" onClick={() => (last ? finish(false) : setAt(at + 1))} className="min-h-11 px-5 rounded-xl bg-[#131315] text-white text-[14px] font-medium">{last ? "Got it" : "Next"}</button>
        </div>
      </div>
    </div>
  );
}
