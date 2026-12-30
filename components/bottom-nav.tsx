"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "./cart-context";
import { useWishlist } from "./wishlist-context";
import { BagIcon, GridIcon, HeartIcon, HomeIcon, SparkIcon } from "./icons";

const ITEM = "relative flex-1 h-14 flex flex-col items-center justify-center gap-0.5 text-[11px] leading-none";

/** App-style menu on phones. Steps aside where a page has its own button at the bottom. */
export function BottomNav() {
  const path = usePathname();
  const { count, setIsOpen } = useCart();
  const { count: wishes, setIsOpen: openWishes } = useWishlist();
  if (/^\/(product|checkout|cart)(\/|$)/.test(path)) return null;
  const on = (href: string) => (path === href ? "text-ink font-semibold" : "text-muted");

  return (
    <>
      <div aria-hidden className="lg:hidden bg-ink h-[calc(56px+env(safe-area-inset-bottom))]" />
      <nav aria-label="Quick menu" className="lg:hidden fixed inset-x-0 bottom-0 z-40 bg-white border-t border-[#E8E4DE] pb-[env(safe-area-inset-bottom)] flex select-none">
        <Link href="/" aria-current={path === "/" ? "page" : undefined} className={`${ITEM} ${on("/")}`}><HomeIcon />Home</Link>
        <button type="button" onClick={() => window.dispatchEvent(new Event("gi:menu"))} className={`${ITEM} text-muted`}><GridIcon />Categories</button>
        <Link href="/collections/new-arrivals" aria-current={path === "/collections/new-arrivals" ? "page" : undefined} className={`${ITEM} ${on("/collections/new-arrivals")}`}><SparkIcon />New</Link>
        <button type="button" onClick={() => openWishes(true)} className={`${ITEM} text-muted`}><HeartIcon />Saved<Dot n={wishes} /></button>
        <button type="button" onClick={() => setIsOpen(true)} className={`${ITEM} text-muted`}><BagIcon />Bag<Dot n={count} /></button>
      </nav>
    </>
  );
}

const Dot = ({ n }: { n: number }) => n > 0 ? (
  <span className="absolute top-1.5 left-[calc(50%+5px)] min-w-[17px] h-[17px] px-1 rounded-full bg-sale text-white text-[10px] leading-[17px] text-center font-semibold">{n > 99 ? "99+" : n}</span>
) : null;
