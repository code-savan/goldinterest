"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { sized } from "@/lib/product-utils";

export type Slide = { id: string; title: string; text: string; cta: string; href: string; image: string; women?: boolean; /** Horizontal focus on phones. */ focus?: string };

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
          <div key={s.id} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}`} inert={i !== index} className="relative w-full shrink-0 snap-start snap-always lg:h-[min(680px,calc(100svh-160px))] lg:min-h-[480px]">
            <div className="h-[52svh] min-h-[340px] max-h-[520px] lg:h-full lg:max-h-none bg-stone">
              <img src={sized(s.image, 1800)} alt="" fetchPriority={i === 0 ? "high" : "low"} loading={i === 0 ? "eager" : "lazy"} decoding="async" className="w-full h-full object-cover lg:!object-center" style={{ objectPosition: s.focus ?? "center" }} />
            </div>
            <div className={`absolute inset-0 flex items-end lg:items-center text-white bg-gradient-to-t from-black/70 via-black/25 via-45% to-transparent to-70% lg:bg-none ${s.women ? "lg:text-cocoa" : "lg:text-ink"}`}>
              <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-16 pb-12 lg:pb-0">
                <div className="lg:max-w-[460px]">
                  {i === 0
                    ? <h1 className={titleClass(s.women)}>{s.title}</h1>
                    : <h2 className={titleClass(s.women)}>{s.title}</h2>}
                  <p className="mt-2 lg:mt-5 text-[14px] lg:text-[17px] leading-5 lg:leading-7 max-w-[40ch]">{s.text}</p>
                  <Link href={s.href} className="mt-4 lg:mt-8 inline-flex items-center justify-center h-11 lg:h-12 px-6 lg:px-7 rounded-full bg-white text-ink lg:bg-charcoal lg:text-white text-[15px] font-semibold lg:hover:bg-black transition-colors">{s.cta}</Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      {slides.length > 1 && (
        <div className="absolute inset-x-0 bottom-0 flex justify-center lg:pt-10 lg:pb-3 pointer-events-none lg:bg-gradient-to-t lg:from-black/35 lg:to-transparent">
          {slides.map((s, i) => (
            <button key={s.id} type="button" aria-label={`Show ${s.title}`} aria-current={i === index} onClick={() => { setPaused(true); go(i); }} className="pointer-events-auto w-7 h-11 flex items-center justify-center">
              <span className={`w-2 h-2 rounded-full bg-white transition-[opacity,transform] duration-300 ${i === index ? "scale-125" : "opacity-50"}`} />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

const titleClass = (women?: boolean) =>
  `text-balance leading-[1.05] tracking-[-0.03em] text-[32px] sm:text-[44px] lg:text-[64px] ${women ? "font-editorial font-normal tracking-[-0.015em]" : "font-head font-semibold"}`;
