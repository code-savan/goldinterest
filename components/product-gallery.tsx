"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type ProductGalleryProps = {
  images: string[];
  alt: string;
  badge?: string;
  /** Image tagged to the currently selected colour, shown first when present. */
  colorImage?: string;
};

export function ProductGallery({ images, alt, badge, colorImage }: ProductGalleryProps) {
  // A colour-tagged image leads the gallery; every uploaded image still follows
  // it so customers can browse the full set whichever colour is selected.
  const slides = useMemo(() => {
    const list = [colorImage, ...(images ?? [])].filter((src): src is string => Boolean(src && src.trim()));
    return Array.from(new Set(list));
  }, [colorImage, images]);

  const count = slides.length;
  const [index, setIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  // Changing colour can swap the leading image; start the gallery over.
  // Adjusting state during render (guarded) avoids an extra effect pass.
  const [prevColorImage, setPrevColorImage] = useState(colorImage);
  if (prevColorImage !== colorImage) {
    setPrevColorImage(colorImage);
    setIndex(0);
  }

  const go = useCallback(
    (delta: number) => {
      if (count < 2) return;
      setIndex((i) => (i + delta + count) % count);
    },
    [count]
  );

  const openLightbox = () => {
    if (!count) return;
    setLightboxOpen(true);
  };

  // Keyboard controls + scroll lock for the full-screen viewer.
  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [lightboxOpen, go]);

  if (count === 0) {
    return <div className="bg-[#F6F5F2] aspect-[3/4] lg:aspect-[4/5]" aria-hidden="true" />;
  }

  const current = slides[Math.min(index, count - 1)];

  return (
    <div className="flex flex-col lg:flex-row gap-3 items-start">
      {/* Main image */}
      <div
        className="group relative order-1 lg:order-2 flex-1 min-w-0 w-full bg-[#F6F5F2] aspect-[3/4] lg:aspect-[4/5] overflow-hidden"
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          const start = touchStartX.current;
          touchStartX.current = null;
          if (start == null) return;
          const dx = (e.changedTouches[0]?.clientX ?? start) - start;
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
        }}
      >
        <button
          type="button"
          onClick={openLightbox}
          className="block w-full h-full cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A] focus-visible:ring-inset"
          aria-label={`Open image ${index + 1} of ${count} full screen`}
        >
          <img
            src={current}
            alt={`${alt} — image ${index + 1} of ${count}`}
            fetchPriority="high"
            decoding="async"
            className="w-full h-full object-cover"
            draggable={false}
          />
        </button>

        {badge && (
          <span className="absolute top-4 left-4 bg-white text-[11px] tracking-[0.16em] uppercase px-3 py-1.5 font-medium border border-black/5 pointer-events-none">
            {badge}
          </span>
        )}

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-white/85 hover:bg-white border border-black/5 shadow-sm transition-colors"
            >
              <Chevron dir="left" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next image"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-white/85 hover:bg-white border border-black/5 shadow-sm transition-colors"
            >
              <Chevron dir="right" />
            </button>
            <span className="absolute bottom-4 right-4 bg-white/90 text-[11px] tracking-[0.12em] px-2.5 py-1 tabular-nums pointer-events-none">
              {index + 1} / {count}
            </span>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {count > 1 && (
        <div
          className="order-2 lg:order-1 flex gap-3 overflow-x-auto lg:flex-col lg:overflow-visible pb-1 snap-x snap-mandatory lg:snap-none w-full lg:w-20 lg:shrink-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="group"
          aria-label="Product images"
        >
          {slides.map((img, i) => (
            <button
              type="button"
              key={`${img}-${i}`}
              onClick={() => setIndex(i)}
              aria-pressed={index === i}
              aria-label={`Show image ${i + 1} of ${count}`}
              className={`relative w-20 h-20 shrink-0 snap-start overflow-hidden border-2 transition-opacity ${
                index === i ? "border-[#0A0A0A]" : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <img src={img} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" draggable={false} />
            </button>
          ))}
        </div>
      )}

      {/* Full-screen viewer */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/95 flex flex-col"
          role="dialog"
          aria-modal="true"
          aria-label={`${alt} image viewer`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxOpen(false);
          }}
        >
          <div className="flex items-center justify-between px-4 sm:px-6 h-14 shrink-0 text-white">
            <span className="text-[11px] tracking-[0.16em] uppercase tabular-nums">
              {index + 1} / {count}
            </span>
            <button
              type="button"
              ref={closeButtonRef}
              onClick={() => setLightboxOpen(false)}
              aria-label="Close image viewer"
              className="w-10 h-10 flex items-center justify-center hover:bg-white/10 transition-colors"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          <div
            className="relative flex-1 min-h-0 flex items-center justify-center px-4 sm:px-16 pb-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) setLightboxOpen(false);
            }}
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              const start = touchStartX.current;
              touchStartX.current = null;
              if (start == null) return;
              const dx = (e.changedTouches[0]?.clientX ?? start) - start;
              if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
            }}
          >
            <img
              src={current}
              alt={`${alt} — image ${index + 1} of ${count}`}
              className="max-w-full max-h-full object-contain select-none"
              draggable={false}
            />
            {count > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Previous image"
                  className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center bg-white/10 hover:bg-white/20 text-white transition-colors"
                >
                  <Chevron dir="left" />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Next image"
                  className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center bg-white/10 hover:bg-white/20 text-white transition-colors"
                >
                  <Chevron dir="right" />
                </button>
              </>
            )}
          </div>

          {count > 1 && (
            <div className="shrink-0 px-4 sm:px-6 pb-5 pt-1 flex gap-2 justify-center overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {slides.map((img, i) => (
                <button
                  type="button"
                  key={`lb-${img}-${i}`}
                  onClick={() => setIndex(i)}
                  aria-label={`Show image ${i + 1} of ${count}`}
                  aria-current={index === i}
                  className={`w-14 h-14 shrink-0 overflow-hidden border-2 transition-opacity ${
                    index === i ? "border-white" : "border-transparent opacity-50 hover:opacity-100"
                  }`}
                >
                  <img src={img} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" draggable={false} />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d={dir === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
    </svg>
  );
}
