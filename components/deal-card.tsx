import type { ReactNode } from "react";
import type { DealContent } from "@/lib/content";
import { cents, percentOff } from "@/lib/pricing";
import { sized } from "@/lib/product-utils";

export type DealItem = { id: string; slug: string; name: string; image: string; price: number; oldPrice?: number | null };
const usd = (n: number) => `$${n.toFixed(2)}`;

function Price({ p, big }: { p: DealItem; big?: boolean }) {
  const off = percentOff(p);
  return (
    <span className={`flex flex-wrap items-baseline gap-x-2 ${big ? "text-[26px] leading-none" : "text-[15px]"}`}>
      <strong className={`font-head font-bold ${off ? "text-sale" : ""}`}>{usd(p.price)}</strong>
      {off > 0 && <s className={`text-mauve ${big ? "text-[16px]" : "text-[13px]"}`}>{usd(p.oldPrice!)}</s>}
    </span>
  );
}
const Off = ({ p, className = "" }: { p: DealItem; className?: string }) =>
  percentOff(p) > 0 ? <span className={`absolute top-3 left-3 rounded-full bg-sale text-white font-head font-bold ${className}`}>{percentOff(p)}% off</span> : null;

/**
 * The inside of the special deal pop-up. The shop and the admin preview both draw this.
 * Every price comes from the product itself, so it can never promise something checkout does not give.
 */
export function DealCard({ deal, items, link, narrow }: { deal: Pick<DealContent, "kicker" | "text" | "cta" | "endsAt">; items: DealItem[]; link: (href: string, className: string, children: ReactNode, label?: string) => ReactNode; narrow?: boolean }) {
  const ends = deal.endsAt ? new Date(`${deal.endsAt}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" }) : "";
  const [one] = items;
  const wide = narrow ? "" : "sm:";
  const button = "mt-5 flex items-center justify-center w-full h-12 rounded-full bg-charcoal text-white text-[15px] font-medium hover:bg-ink transition-colors";
  const small = "text-[14px] leading-5 text-[#6d524f]";

  if (items.length === 1)
    return (
      <div className={narrow ? "" : "sm:grid sm:grid-cols-2"}>
        <div className={`relative bg-rose ${narrow ? "aspect-[4/3]" : "aspect-[4/3] sm:aspect-auto sm:min-h-[420px]"} overflow-hidden`}>
          <img src={sized(one.image, 900)} alt={one.name} className="absolute inset-0 w-full h-full object-cover" />
          <Off p={one} className="px-3.5 py-1.5 text-[15px]" />
        </div>
        <div className={`p-5 ${wide && "sm:p-9 sm:flex sm:flex-col sm:justify-center"}`}>
          <p className="text-[14px] font-semibold text-sale">{deal.kicker || "Special deal"}</p>
          <h2 id="deal-title" className={`mt-1.5 font-editorial text-[26px] leading-[1.12] text-balance ${wide && "sm:text-[34px]"}`}>{one.name}</h2>
          {deal.text && <p className={`mt-2.5 ${small}`}>{deal.text}</p>}
          <div className="mt-4"><Price p={one} big /></div>
          {(percentOff(one) > 0 || ends) && <p className={`mt-2 ${small}`}>{[percentOff(one) > 0 && `You save ${usd(cents(one.oldPrice! - one.price))}.`, ends && `Ends ${ends}.`].filter(Boolean).join(" ")}</p>}
          {link(`/product/${one.slug}`, button, deal.cta || "Shop the deal")}
        </div>
      </div>
    );

  return (
    <div className={`p-5 ${wide && "sm:p-8"}`}>
      <h2 id="deal-title" className={`pr-12 font-editorial text-[28px] leading-[1.12] ${wide && "sm:text-[36px]"}`}>{deal.kicker || "Special deal"}</h2>
      {(deal.text || ends) && <p className={`mt-1.5 pr-8 ${small}`}>{[deal.text, ends && `Ends ${ends}.`].filter(Boolean).join(" ")}</p>}
      <div className={`mt-4 grid grid-cols-2 gap-3 ${wide && (items.length === 3 ? "sm:grid-cols-3" : items.length > 3 ? "sm:grid-cols-4" : "")}`}>
        {items.map((p) => link(`/product/${p.slug}`, "group block", (
          <>
            <span className="relative block aspect-[4/5] rounded-lg overflow-hidden bg-rose">
              <img src={sized(p.image, 500)} alt="" className="w-full h-full object-cover" />
              <Off p={p} className="px-2.5 py-1 text-[12px]" />
            </span>
            <span className="mt-2 block text-[14px] leading-5 line-clamp-2 group-hover:underline underline-offset-4">{p.name}</span>
            <Price p={p} />
          </>
        ), p.id))}
      </div>
    </div>
  );
}
