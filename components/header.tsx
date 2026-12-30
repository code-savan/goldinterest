"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { NavData } from "@/lib/collections";
import { useCart } from "./cart-context";
import { useWishlist } from "./wishlist-context";
import { Logo } from "./logo";
import { AccountIcon, BagIcon, ChevronIcon, CloseIcon, HeartIcon, MenuIcon, SearchIcon } from "./icons";

const ICON = "relative w-11 h-11 flex items-center justify-center hover:opacity-60 transition-opacity";
const TOP = "h-12 inline-flex items-center gap-1 text-[14px] font-medium border-b-2 border-transparent hover:border-charcoal transition-colors";

export function Header({ nav, email }: { nav: NavData; email?: string }) {
  const { count, setIsOpen } = useCart();
  const { count: wishCount, setIsOpen: setWishOpen } = useWishlist();
  const pathname = usePathname();
  const router = useRouter();
  const [menu, setMenu] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const [search, setSearch] = useState(false);
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Moving to another page closes whatever was open.
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setMenu(null);
    setMobile(false);
    setSearch(false);
  }

  // The phone menu at the bottom of the screen opens the same panel.
  useEffect(() => {
    const show = () => setMobile(true);
    window.addEventListener("gi:menu", show);
    return () => window.removeEventListener("gi:menu", show);
  }, []);

  useEffect(() => {
    if (search) input.current?.focus();
  }, [search]);

  useEffect(() => {
    if (!mobile && !menu && !search) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMobile(false);
      setMenu(null);
      setSearch(false);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    if (mobile) document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [mobile, menu, search]);

  const open = (m: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setMenu(m);
  };
  const closeSoon = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setMenu(null), 160);
  };
  const shut = () => {
    setMenu(null);
    setMobile(false);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    setSearch(false);
    setMobile(false);
    router.push(`/search?q=${encodeURIComponent(q.trim())}`);
  };

  const extra = [
    nav.newArrivals && { label: "New Arrivals", href: "/collections/new-arrivals" },
    nav.bestsellers && { label: "Bestsellers", href: "/collections/bestsellers" },
    nav.sale && { label: "Sale", href: "/collections/sale" },
  ].filter((l): l is { label: string; href: string } => Boolean(l));

  const searchForm = (id: string, ref?: typeof input) => (
    <form onSubmit={submit} role="search" className="flex items-center gap-3 border-b border-charcoal">
      <SearchIcon className="shrink-0" />
      <label htmlFor={id} className="sr-only">Search the store</label>
      <input ref={ref} id={id} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search hoodies, koi, wallpaper" enterKeyHint="search" className="flex-1 min-w-0 h-12 bg-transparent text-[16px] outline-none placeholder:text-muted" />
      <button type="submit" className="h-11 px-2 text-[14px] font-medium">Search</button>
    </form>
  );

  return (
    <>
      <header className="sticky top-0 z-40 bg-background border-b border-[#E8E4DE]" onMouseLeave={closeSoon}>
        <div className="mx-auto max-w-[1440px] px-2 sm:px-4 lg:px-8">
          <div className="h-[60px] lg:h-[68px] grid grid-cols-[1fr_auto_1fr] items-center">
            <div className="flex items-center">
              <button type="button" className={`${ICON} lg:hidden`} aria-label="Open menu" aria-expanded={mobile} onClick={() => setMobile(true)}><MenuIcon /></button>
              <button type="button" className={ICON} aria-label="Search" aria-expanded={search} onClick={() => { setMenu(null); setSearch((v) => !v); }}><SearchIcon /></button>
            </div>
            <Link href="/" aria-label="Gold Interest home" className="origin-center max-[374px]:scale-90"><Logo /></Link>
            <div className="flex items-center justify-end">
              <button type="button" className={`${ICON} hidden sm:flex`} aria-label={`Wishlist, ${wishCount} items`} onClick={() => setWishOpen(true)}><HeartIcon />{wishCount > 0 && <Count n={wishCount} />}</button>
              <Link href="/account" className={ICON} aria-label="Your orders"><AccountIcon /></Link>
              <button type="button" className={ICON} aria-label={`Bag, ${count} items`} onClick={() => setIsOpen(true)}><BagIcon />{count > 0 && <Count n={count} />}</button>
            </div>
          </div>

          <nav aria-label="Main" className="hidden lg:flex justify-center gap-9">
            {nav.fashion.map((g) => (
              <button key={g.href} type="button" className={`${TOP} ${menu === g.href ? "border-charcoal" : ""}`} aria-expanded={menu === g.href} aria-controls="mega" onMouseEnter={() => open(g.href)} onClick={() => setMenu(menu === g.href ? null : g.href)}>
                {g.women ? "Women’s" : "Unisex"} <ChevronIcon className={`transition-transform ${menu === g.href ? "rotate-180" : ""}`} />
              </button>
            ))}
            {nav.decor.length > 0 && (
              <button type="button" className={`${TOP} ${menu === "decor" ? "border-charcoal" : ""}`} aria-expanded={menu === "decor"} aria-controls="mega" onMouseEnter={() => open("decor")} onClick={() => setMenu(menu === "decor" ? null : "decor")}>
                Wall Art &amp; Home Décor <ChevronIcon className={`transition-transform ${menu === "decor" ? "rotate-180" : ""}`} />
              </button>
            )}
            {extra.map((l) => (<Link key={l.href} href={l.href} className={TOP} onMouseEnter={closeSoon}>{l.label}</Link>))}
          </nav>
        </div>

        {menu && (
          <div id="mega" className="hidden lg:block absolute inset-x-0 top-full bg-background border-b border-[#E8E4DE] shadow-[0_16px_32px_-20px_rgba(41,39,37,.35)]" onMouseEnter={() => open(menu)}>
            <div className="mx-auto max-w-[1080px] px-8 py-9 flex justify-center gap-24">
              {menu !== "decor"
                ? nav.fashion.filter((g) => g.href === menu).map((g) => (
                    <div key={g.href} className={g.women ? "min-w-[340px]" : "min-w-[200px]"}>
                      <Link href={g.href} onClick={shut} className="font-head text-[17px] font-semibold hover:underline underline-offset-4">{g.title}</Link>
                      <ul className={`mt-4 grid gap-x-10 gap-y-1 grid-cols-2`}>
                        {g.links.map((l) => (<li key={l.href}><Link href={l.href} onClick={shut} className="block py-1.5 text-[14px] text-muted hover:text-ink">{l.label}</Link></li>))}
                      </ul>
                    </div>
                  ))
                : (
                    <div>
                      <Link href="/collections/wall-art" onClick={shut} className="font-head text-[17px] font-semibold hover:underline underline-offset-4">Shop all wall art and décor</Link>
                      <ul className="mt-4 flex gap-10">
                        {nav.decor.map((l) => (<li key={l.href}><Link href={l.href} onClick={shut} className="block py-1.5 text-[14px] text-muted hover:text-ink">{l.label}</Link></li>))}
                      </ul>
                    </div>
                  )}
            </div>
          </div>
        )}

        {search && (
          <div className="absolute inset-x-0 top-full bg-background border-b border-[#E8E4DE]">
            <div className="mx-auto max-w-[760px] px-4 py-4 lg:px-8 lg:py-8">{searchForm("site-search", input)}</div>
          </div>
        )}
      </header>

      {/* Mobile menu */}
      <div className={`lg:hidden fixed inset-0 z-[70] ${mobile ? "" : "pointer-events-none"}`} inert={!mobile}>
        <button type="button" aria-label="Close menu" tabIndex={-1} className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${mobile ? "opacity-100" : "opacity-0"}`} onClick={() => setMobile(false)} />
        <div role="dialog" aria-modal="true" aria-label="Menu" className={`absolute inset-y-0 left-0 w-[88%] max-w-[400px] bg-background flex flex-col transition-transform duration-300 ease-[cubic-bezier(.32,.72,0,1)] ${mobile ? "translate-x-0" : "-translate-x-full"}`}>
          <div className="flex items-center justify-between pl-5 pr-2 h-[60px] border-b border-[#E8E4DE] shrink-0">
            <span className="font-head font-semibold text-[17px]">Menu</span>
            <button type="button" className={ICON} aria-label="Close menu" onClick={() => setMobile(false)}><CloseIcon /></button>
          </div>
          <div className="flex-1 overflow-y-auto overscroll-contain px-5 pb-10">
            <div className="py-4">{searchForm("mobile-search")}</div>
            {nav.fashion.map((g) => (<MobileGroup key={g.href} title={g.title} href={g.href} links={g.links} onNav={shut} open />))}
            {nav.decor.length > 0 && <MobileGroup title="Wall Art & Home Décor" href="/collections/wall-art" links={nav.decor} onNav={shut} />}
            {extra.map((l) => (<Link key={l.href} href={l.href} onClick={shut} className="flex items-center min-h-[52px] border-b border-[#E8E4DE] font-head font-semibold text-[16px]">{l.label}</Link>))}
            <div className="pt-4 grid">
              <button type="button" className="text-left min-h-[44px] text-[15px] text-muted" onClick={() => { setMobile(false); setWishOpen(true); }}>Wishlist{wishCount ? ` (${wishCount})` : ""}</button>
              {[["Your orders", "/account"], ["About Us", "/about"], ["Contact", "/contact"], ["Help & FAQs", "/help"]].map(([label, href]) => (<Link key={href} href={href} onClick={shut} className="flex items-center min-h-[44px] text-[15px] text-muted">{label}</Link>))}
              {email && <a href={`mailto:${email}`} className="flex items-center min-h-[44px] text-[15px] text-muted">{email}</a>}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function Count({ n }: { n: number }) {
  return <span className="absolute top-1 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-charcoal text-white text-[11px] leading-[18px] text-center font-medium">{n > 99 ? "99+" : n}</span>;
}

function MobileGroup({ title, href, links, onNav, open }: { title: string; href: string; links: { label: string; href: string }[]; onNav: () => void; open?: boolean }) {
  return (
    <details open={open} className="group border-b border-[#E8E4DE]">
      <summary className="flex items-center justify-between min-h-[52px] cursor-pointer list-none [&::-webkit-details-marker]:hidden font-head font-semibold text-[16px]">
        {title}<ChevronIcon className="transition-transform group-open:rotate-180" />
      </summary>
      <ul className="pb-3">
        <li><Link href={href} onClick={onNav} className="flex items-center min-h-[44px] text-[15px] font-medium">Shop all</Link></li>
        {links.map((l) => (<li key={l.href}><Link href={l.href} onClick={onNav} className="flex items-center min-h-[44px] text-[15px] text-muted">{l.label}</Link></li>))}
      </ul>
    </details>
  );
}
