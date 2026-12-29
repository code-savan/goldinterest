"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { sized } from "@/lib/product-utils";
import { ChevronIcon } from "./icons";

export type Slide = { title: string; text: string; cta: string; href: string; image: string; women?: boolean; /** Horizontal focus on phones. */ focus?: string };

export function HeroSlider({ slides }: { slides: Slide[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hold, setHold] = useState(false);

  const go = useCallback((i: number) => {
    const el = track.current;
    if (!el) return;
    const next = (i + slides.length) % slides.length;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: next * el.clientWidth, behavior: calm ? "auto" : "smooth" });
  }, [slides.length]);

  useEffect(() => {
    if (paused || hold || slides.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => { if (!document.hidden) go(index + 1); }, 6500);
    return () => clearTimeout(t);
  }, [index, paused, hold, go, slides.length]);

  return (
    <section aria-roledescription="carousel" aria-label="Featured collections" className="relative" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)} onTouchStart={() => setPaused(true)}>
      <div ref={track} onScroll={(e) => { const el = e.currentTarget; const i = Math.round(el.scrollLeft / el.clientWidth); if (i !== index) setIndex(i); }} className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar">
        {slides.map((s, i) => (
          <div key={s.href} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}`} inert={i !== index} className="relative w-full shrink-0 snap-start snap-always lg:h-[min(680px,calc(100svh-160px))] lg:min-h-[480px]">
            <div className="h-[58svh] max-h-[560px] lg:h-full lg:max-h-none bg-stone">
              <img src={sized(s.image, 1800)} alt="" fetchPriority={i === 0 ? "high" : "low"} loading={i === 0 ? "eager" : "lazy"} decoding="async" className="w-full h-full object-cover lg:!object-center" style={{ objectPosition: s.focus ?? "center" }} />
            </div>
            <div className={`${s.women ? "bg-ivory text-cocoa" : "bg-background text-ink"} lg:!bg-transparent lg:absolute lg:inset-0 lg:flex lg:items-center`}>
              <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-16 py-6 lg:py-0">
                <div className="lg:max-w-[460px] min-h-[178px] lg:min-h-0">
                  {i === 0
                    ? <h1 className={titleClass(s.women)}>{s.title}</h1>
                    : <h2 className={titleClass(s.women)}>{s.title}</h2>}
                  <p className="mt-3 lg:mt-5 text-[15px] lg:text-[17px] leading-6 lg:leading-7 max-w-[40ch]">{s.text}</p>
                  <Link href={s.href} className="mt-5 lg:mt-8 inline-flex items-center justify-center h-12 px-7 bg-charcoal text-white text-[15px] font-medium hover:bg-black transition-colors">{s.cta}</Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      {slides.length > 1 && (
        <div className="flex items-center justify-center lg:justify-end lg:absolute lg:bottom-5 lg:right-10 pb-1 lg:pb-0">
          <button type="button" className="w-11 h-11 hidden lg:flex items-center justify-center bg-white/85 hover:bg-white" aria-label="Previous slide" onClick={() => go(index - 1)}><ChevronIcon dir="left" /></button>
          <div className="flex px-2">
            {slides.map((s, i) => (<button key={s.href} type="button" aria-label={`Show ${s.title}`} aria-current={i === index} onClick={() => go(i)} className="w-9 h-11 flex items-center justify-center"><span className={`h-[3px] transition-[width,background-color] duration-300 ${i === index ? "w-7 bg-charcoal" : "w-4 bg-taupe"}`} /></button>))}
          </div>
          <button type="button" className="h-11 px-3 text-[13px] underline underline-offset-4 lg:bg-white/85" onClick={() => setPaused((v) => !v)}>{paused ? "Play" : "Pause"}</button>
          <button type="button" className="w-11 h-11 hidden lg:flex items-center justify-center bg-white/85 hover:bg-white" aria-label="Next slide" onClick={() => go(index + 1)}><ChevronIcon dir="right" /></button>
        </div>
      )}
    </section>
  );
}

const titleClass = (women?: boolean) =>
  `text-balance leading-[1.05] tracking-[-0.03em] text-[34px] sm:text-[44px] lg:text-[64px] ${women ? "font-editorial font-normal tracking-[-0.015em]" : "font-head font-semibold"}`;
