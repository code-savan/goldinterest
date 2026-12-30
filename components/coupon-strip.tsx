"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { PublicOffer } from "@/lib/store";

export const COUPON_KEY = "goldinterest-coupon";

/** Shows the owner's current code. Tapping it saves the code, and checkout fills it in. */
export function CouponStrip({ offer }: { offer: PublicOffer }) {
  const path = usePathname();
  const [saved, setSaved] = useState(false);
  useEffect(() => { try { setSaved(localStorage.getItem(COUPON_KEY) === offer.code); } catch {} }, [offer.code]);
  if (path.startsWith("/checkout")) return null;
  const ends = offer.endsAt ? new Date(offer.endsAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }) : "";

  return (
    <div className="bg-blush-soft text-cocoa">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 min-h-[52px] py-1.5 flex items-center justify-between lg:justify-center gap-4">
        <p className="min-w-0 text-[13px] leading-[18px]">
          <strong className="font-head font-bold text-[15px] text-sale">{offer.label}</strong>{" "}
          {offer.text || "your order"}{ends && <span className="text-mauve">. Ends {ends}</span>}
        </p>
        <button
          type="button"
          aria-live="polite"
          onClick={() => { try { localStorage.setItem(COUPON_KEY, offer.code); } catch {} setSaved(true); }}
          className={`shrink-0 h-10 px-3.5 rounded-full text-[13px] font-semibold border border-dashed ${saved ? "border-transparent bg-white" : "border-sale text-sale"}`}
        >
          {saved ? `${offer.code} saved for checkout` : `Use code ${offer.code}`}
        </button>
      </div>
    </div>
  );
}
