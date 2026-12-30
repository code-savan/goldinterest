import Link from "next/link";
import type { ReactNode } from "react";
import type { Product } from "@/lib/products";
import { ProductCard } from "./product-card";

export function SectionHead({ title, href, cta = "Shop all", children }: { title: ReactNode; href?: string; cta?: string; children?: ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-6">
      <div>
        <h2 className="font-head font-semibold text-[21px] lg:text-[30px] leading-tight tracking-[-0.02em] text-balance">{title}</h2>
        {children && <p className="mt-2 text-[15px] leading-6 text-muted max-w-[56ch]">{children}</p>}
      </div>
      {href && <Link href={href} className="shrink-0 inline-flex items-center min-h-11 text-[14px] font-medium underline underline-offset-4 decoration-taupe hover:decoration-charcoal">{cta}</Link>}
    </div>
  );
}

/** Four across on desktop, a swipeable row on phones. */
export function ProductRow({ products }: { products: Product[] }) {
  return (
    <div className="relative mt-4 lg:mt-7 -mx-4 sm:-mx-6 lg:mx-0 px-4 sm:px-6 lg:px-0 scroll-px-4 sm:scroll-px-6 flex lg:grid lg:grid-cols-4 gap-2.5 sm:gap-4 lg:gap-x-5 lg:gap-y-10 overflow-x-auto lg:overflow-visible snap-x snap-mandatory no-scrollbar">
      {products.map((p) => (<div key={p.id} className="w-[42%] sm:w-[28%] lg:w-auto shrink-0 snap-start"><ProductCard product={p} /></div>))}
    </div>
  );
}
