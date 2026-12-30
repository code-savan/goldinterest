"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { DECOR } from "@/lib/collections";
import { GARMENTS, materialFor } from "@/lib/garments";
import { percentOff } from "@/lib/pricing";
import { money, sizesFor } from "@/lib/product-utils";
import type { Product } from "@/lib/products";
import { SHIPPING } from "@/lib/shipping";
import { ProductGallery } from "./product-gallery";
import { paperSizes, SizeGuide } from "./size-guide";
import { useCart } from "./cart-context";
import { useWishlist } from "./wishlist-context";
import { useToast } from "./toast";
import { ChevronIcon, HeartIcon } from "./icons";

export function ProductDetailClient({ product }: { product: Product }) {
  const { addItem, setIsOpen } = useCart();
  const { toggle, has } = useWishlist();
  const { showToast } = useToast();
  const sizeRef = useRef<HTMLFieldSetElement>(null);

  const garment = product.garment ? GARMENTS[product.garment] : undefined;
  const isDecor = DECOR.includes(product.category);
  const everySize = product.sizes ?? [];
  const [color, setColor] = useState(product.colors[0]?.name ?? "");
  const available = sizesFor(product, color);
  const [size, setSize] = useState(everySize.length === 1 ? everySize[0] : "");
  const [qty, setQty] = useState(1);
  const [missing, setMissing] = useState(false);
  const [guide, setGuide] = useState(false);
  const saved = has(product.id);
  const off = percentOff(product), sale = off > 0;

  // Show the chosen colour plus the shared views, not every other colour's photo.
  const chosen = product.colors.find((c) => c.name === color);
  const otherColors = new Set(product.colors.filter((c) => c.name !== color && c.image && c.image !== chosen?.image).map((c) => c.image));
  const own = product.images.filter((i) => !otherColors.has(i));
  const images = own.length || chosen?.image ? own : product.images;

  const pickColor = (name: string) => {
    setColor(name);
    if (size && !sizesFor(product, name).includes(size)) setSize("");
  };

  const add = () => {
    if (everySize.length && !size) {
      setMissing(true);
      sizeRef.current?.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      sizeRef.current?.querySelector<HTMLButtonElement>("button:not([disabled])")?.focus({ preventScroll: true });
      return;
    }
    addItem(product, { color: color || undefined, size: size || undefined, quantity: qty });
    showToast({ title: "Added to bag", description: [product.name, color, size].filter(Boolean).join(", "), image: chosen?.image ?? product.images[0] });
    setIsOpen(true);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(360px,0.75fr)] gap-6 lg:gap-14 mt-2 lg:mt-4">
      <div className="-mx-4 sm:mx-0 min-w-0"><ProductGallery images={images} alt={color ? `${product.name} in ${color}` : product.name} badge={product.badge} colorImage={chosen?.image} /></div>

      <div className="lg:sticky lg:top-[136px] h-fit min-w-0">
        <h1 className="font-head font-semibold text-[26px] lg:text-[34px] leading-[1.15] tracking-[-0.02em] text-balance">{product.name}</h1>
        <p className="mt-3 text-[20px]"><span className={`font-semibold ${sale ? "text-[var(--sale)]" : ""}`}>{money(product.price)}</span>{sale && <><span className="sr-only"> was </span><s className="ml-3 text-[16px] text-muted">{money(product.oldPrice!)}</s><span className="ml-3 align-[2px] bg-sale text-white text-[13px] font-semibold px-1.5 py-0.5">−{off}%</span></>}</p>
        <p className="mt-1 text-[14px] text-muted">{SHIPPING.cost}</p>

        {product.colors.length > 0 && (
          <fieldset className="mt-7">
            <legend className="text-[14px]"><span className="font-semibold">Colour</span> <span className="text-muted">{color}</span></legend>
            <div className="mt-2 -ml-1 flex flex-wrap">
              {product.colors.map((c) => (
                <button key={c.name} type="button" onClick={() => pickColor(c.name)} title={c.name} aria-label={c.name} aria-pressed={color === c.name} className="w-12 h-12 flex items-center justify-center">
                  <span className={`w-9 h-9 rounded-full border border-black/30 ${color === c.name ? "ring-[1.5px] ring-charcoal ring-offset-[3px] ring-offset-background" : ""}`} style={{ background: c.hex }} />
                </button>
              ))}
            </div>
          </fieldset>
        )}

        {everySize.length > 0 && (
          <fieldset ref={sizeRef} className="mt-6" aria-describedby={missing && !size ? "size-error" : undefined}>
            <legend className="text-[14px]"><span className="font-semibold">Size</span> <span className="text-muted">{size}</span></legend>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {everySize.map((s) => {
                const ok = available.includes(s);
                return <button key={s} type="button" disabled={!ok} aria-pressed={size === s} onClick={() => { setSize(s); setMissing(false); }} className={`min-w-[56px] h-12 px-3.5 border text-[15px] ${size === s ? "bg-charcoal border-charcoal text-white" : "bg-white border-[#D6CFC6] hover:border-charcoal"} disabled:bg-transparent disabled:text-[#A79D93] disabled:line-through disabled:hover:border-[#D6CFC6]`}>{s}</button>;
              })}
            </div>
            {missing && !size && <p id="size-error" role="alert" className="mt-2.5 text-[14px] text-[var(--sale)]">Choose a size to add this to your bag.</p>}
            {available.length < everySize.length && <p className="mt-2.5 text-[13px] text-muted">Some sizes are not made in {color}.</p>}
            {garment?.fitNote && <p className="mt-2.5 text-[14px] leading-6 text-muted">{garment.fitNote}</p>}
            {(garment || (isDecor && paperSizes(everySize))) && <button type="button" onClick={() => setGuide(true)} className="mt-1 min-h-11 text-[14px] font-medium underline underline-offset-4">Size guide</button>}
          </fieldset>
        )}

        <div className="sticky bottom-0 lg:static z-20 -mx-4 sm:mx-0 px-4 sm:px-0 mt-5 py-3 pb-[max(12px,env(safe-area-inset-bottom))] bg-background border-t border-[#E8E4DE] lg:border-0 flex gap-2.5">
          <div role="group" aria-label="Quantity" className="flex items-center border border-[#D6CFC6] bg-white h-[52px] shrink-0">
            <button type="button" aria-label="Decrease quantity" disabled={qty <= 1} onClick={() => setQty((q) => q - 1)} className="w-11 h-full text-[18px] disabled:opacity-30">−</button>
            <output className="w-6 text-center text-[15px] tabular-nums">{qty}</output>
            <button type="button" aria-label="Increase quantity" disabled={qty >= 99} onClick={() => setQty((q) => q + 1)} className="w-11 h-full text-[18px] disabled:opacity-30">+</button>
          </div>
          <button type="button" onClick={add} className="flex-1 h-[52px] bg-charcoal text-white text-[15px] font-semibold hover:bg-black active:scale-[0.99] transition-[background-color,transform]">Add to bag</button>
          <button type="button" onClick={() => toggle(product)} aria-pressed={saved} aria-label={saved ? "Remove from wishlist" : "Save to wishlist"} className="w-[52px] h-[52px] shrink-0 border border-[#D6CFC6] bg-white flex items-center justify-center hover:border-charcoal max-[359px]:hidden"><HeartIcon filled={saved} /></button>
        </div>

        <p className="mt-6 text-[15px] leading-7">{product.description}</p>

        <div className="mt-6 border-t border-[#E8E4DE]">
          {garment && (
            <Section title="Details and fit" open>
              <List items={[garment.fit, ...garment.features, ...product.details]} />
              <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5"><dt>Sizes{chosen?.sizes ? ` in ${color}` : ""}</dt><dd className="text-ink">{available.join(", ")}</dd></dl>
            </Section>
          )}
          {!garment && product.details.length > 0 && <Section title="Details" open><List items={product.details} /></Section>}
          {garment && (
            <Section title="Fabric and care">
              <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5"><dt>Material{color ? ` in ${color}` : ""}</dt><dd className="text-ink">{materialFor(garment, color)}</dd><dt>Fabric weight</dt><dd className="text-ink">{garment.weight}</dd></dl>
              <div className="mt-4"><List items={garment.care} /></div>
            </Section>
          )}
          <Section title="Shipping">
            <p>{SHIPPING.cost}. {isDecor ? "Delivery times:" : `Each garment is printed after you order, which takes ${SHIPPING.production}. Delivery then takes:`}</p>
            <dl className="mt-3 grid grid-cols-[1fr_auto] gap-x-5 gap-y-1.5">{SHIPPING.zones.map((z) => (<div key={z.name} className="contents"><dt>{z.name}</dt><dd className="text-ink text-right">{isDecor ? z.decor : z.fashion}</dd></div>))}</dl>
            <Link href="/shipping" className="mt-3 inline-block underline underline-offset-4 text-ink">Shipping information</Link>
          </Section>
          <Section title="Returns">
            <p>All sales are final. If your order arrives damaged or faulty, email us within 48 hours with photos and we will replace it. Your legal rights are not affected.</p>
            <Link href="/returns" className="mt-3 inline-block underline underline-offset-4 text-ink">Returns and refunds</Link>
          </Section>
        </div>
      </div>
      <SizeGuide garment={garment} sizes={everySize} open={guide} onClose={() => setGuide(false)} />
    </div>
  );
}

function Section({ title, open, children }: { title: string; open?: boolean; children: ReactNode }) {
  return (
    <details open={open} className="group border-b border-[#E8E4DE]">
      <summary className="flex items-center justify-between min-h-[56px] cursor-pointer list-none [&::-webkit-details-marker]:hidden font-head font-semibold text-[16px]">{title}<ChevronIcon className="transition-transform group-open:rotate-180" /></summary>
      <div className="pb-5 text-[14px] leading-6 text-muted">{children}</div>
    </details>
  );
}

const List = ({ items }: { items: string[] }) => <ul className="list-disc pl-4 space-y-1">{[...new Set(items)].map((i) => <li key={i}>{i}</li>)}</ul>;
