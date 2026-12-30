"use client";

import Link from "next/link";
import { useState } from "react";
import type { Product } from "@/lib/products";
import { percentOff } from "@/lib/pricing";
import { imageFor, money, sized, sizesFor } from "@/lib/product-utils";
import { useCart } from "./cart-context";
import { useWishlist } from "./wishlist-context";
import { useToast } from "./toast";
import { BagIcon, CloseIcon, HeartIcon } from "./icons";

export function ProductCard({ product, priority }: { product: Product; priority?: boolean }) {
  const { addItem } = useCart();
  const { toggle, has } = useWishlist();
  const { showToast } = useToast();
  const wished = has(product.id);
  const [color, setColor] = useState(product.colors[0]?.name);
  const [tray, setTray] = useState(false);
  const href = `/product/${product.slug}`;
  const image = imageFor(product, color);
  const second = product.images.find((i) => i !== image && !product.colors.some((c) => c.image === i));
  const sizes = sizesFor(product, color);
  const off = percentOff(product), sale = off > 0;

  const add = (size?: string) => {
    addItem(product, { color, size });
    setTray(false);
    showToast({ title: "Added to bag", description: [product.name, color, size].filter(Boolean).join(", "), image });
  };

  return (
    <article className="group relative flex flex-col min-w-0">
      <div className="relative overflow-hidden bg-stone aspect-[4/5]" onMouseLeave={() => setTray(false)}>
        <Link href={href} className="absolute inset-0 block" aria-label={product.name}>
          <img src={sized(image)} srcSet={/unsplash|imgix/.test(image) ? `${sized(image, 480)} 480w, ${sized(image, 800)} 800w` : undefined} sizes="(max-width: 1024px) 50vw, 25vw" alt={product.name} loading={priority ? "eager" : "lazy"} decoding="async" className="w-full h-full object-cover" />
          {second && <img src={sized(second)} alt="" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover opacity-0 transition-opacity duration-300 [@media(hover:hover)]:group-hover:opacity-100" />}
        </Link>
        <div className="absolute top-0 left-0 flex flex-col items-start gap-1 pointer-events-none">
          {sale && <span className="bg-sale text-white text-[13px] leading-none px-2 py-1.5 font-semibold">−{off}%</span>}
          {product.badge && <span className="bg-white text-ink text-[12px] leading-none px-2 py-1.5 font-medium">{product.badge}</span>}
        </div>
        <button type="button" onClick={() => toggle(product)} aria-pressed={wished} aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`} className="absolute top-0.5 right-0.5 w-11 h-11 flex items-center justify-center active:scale-90 transition-transform">
          <span className="w-9 h-9 rounded-full bg-white/90 flex items-center justify-center"><HeartIcon filled={wished} className="w-[18px] h-[18px]" /></span>
        </button>

        {tray ? (
          <div className="absolute inset-x-0 bottom-0 bg-white p-3">
            <div className="flex items-center justify-between -mt-1.5">
              <span className="text-[13px] font-medium">Choose a size</span>
              <button type="button" aria-label="Close sizes" onClick={() => setTray(false)} className="w-9 h-9 -mr-2 flex items-center justify-center"><CloseIcon className="w-4 h-4" /></button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {sizes.map((s) => (<button key={s} type="button" onClick={() => add(s)} className="min-w-10 h-10 px-2 border border-[#D6CFC6] text-[13px] hover:bg-charcoal hover:text-white hover:border-charcoal">{s}</button>))}
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => (sizes.length > 1 ? setTray(true) : add(sizes[0]))} className="hidden [@media(hover:hover)]:block absolute inset-x-3 bottom-3 h-11 bg-white text-[14px] font-medium opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 focus-visible:opacity-100 focus-visible:translate-y-0 transition-[opacity,transform] duration-200 hover:bg-charcoal hover:text-white">
            Quick add
          </button>
        )}
      </div>

      <div className="pt-2 lg:pt-3">
        <h3 className="text-[13px] lg:text-[14px] leading-[18px] lg:leading-5"><Link href={href} className="hover:underline underline-offset-4 line-clamp-1 lg:line-clamp-2">{product.name}</Link></h3>
        <div className="flex items-center justify-between">
        <p className="text-[13px]">
          <span className={`font-bold text-[16px] ${sale ? "text-sale" : ""}`}>{money(product.price)}</span>
          {sale && <><span className="sr-only"> was </span><s className="ml-2 text-muted">{money(product.oldPrice!)}</s></>}
        </p>
        <button type="button" aria-label={`Add ${product.name} to bag`} onClick={() => (sizes.length > 1 ? setTray(true) : add(sizes[0]))} className="[@media(hover:hover)]:hidden w-11 h-11 -mr-1 flex items-center justify-center active:scale-90 transition-transform"><span className="w-9 h-7 rounded-full border border-charcoal flex items-center justify-center"><BagIcon className="w-4 h-4" /></span></button>
        </div>
        {product.colors.length > 1 && (
          <div className="-ml-1.5 flex flex-wrap">
            {product.colors.slice(0, 6).map((c) => (
              <button key={c.name} type="button" onClick={() => setColor(c.name)} aria-label={`Show in ${c.name}`} aria-pressed={c.name === color} title={c.name} className="w-8 h-8 flex items-center justify-center">
                <span className={`w-[18px] h-[18px] rounded-full border border-black/30 ${c.name === color ? "ring-1 ring-charcoal ring-offset-2 ring-offset-background" : ""}`} style={{ background: c.hex }} />
              </button>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
