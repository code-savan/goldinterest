"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoutButton } from "@/components/admin/logout-button";

const links = [
  {
    href: "/admin",
    label: "Dashboard",
    exact: true,
    icon: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
        <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
        <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
        <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
      </svg>
    ),
  },
  {
    href: "/admin/products",
    label: "Products",
    exact: false,
    icon: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M6 7h12l-1.2 12.2a1 1 0 0 1-1 .8H8.2a1 1 0 0 1-1-.8L6 7Z" strokeLinejoin="round" />
        <path d="M9 9V6a3 3 0 0 1 6 0v3" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    href: "/admin/collections",
    label: "Collections",
    exact: false,
    icon: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 9.500h16V20H4zM6 6.500h12M8 3.500h8" />
      </svg>
    ),
  },
  {
    href: "/admin/homepage",
    label: "Homepage",
    exact: false,
    icon: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M4 10.5 12 4l8 6.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M6 9.5V19h12V9.5" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    href: "/admin/deals",
    label: "Special deal",
    exact: false,
    icon: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 9h16v3H4zM5.500 12v8h13v-8M12 9v11M12 9S10.500 4 8 4.500 8.500 9 12 9ZM12 9s1.500-5 4-4.500S15.500 9 12 9Z" />
      </svg>
    ),
  },
  {
    href: "/admin/words",
    label: "Words and pages",
    exact: false,
    icon: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 6V4.500h14V6M12 4.500v15M9 19.500h6" />
      </svg>
    ),
  },
  {
    href: "/admin/discounts",
    label: "Discounts",
    exact: false,
    icon: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M4 4h7l9 9-7 7-9-9V4Z" strokeLinejoin="round" />
        <circle cx="9" cy="9" r="1.4" />
      </svg>
    ),
  },
  {
    href: "/admin/orders",
    label: "Orders",
    exact: false,
    icon: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M4 7h16v11a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18V7Z" strokeLinejoin="round" />
        <path d="M4 7l1.5-3h13L20 7M8.5 11h7" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    href: "/admin/reviews",
    label: "Reviews",
    exact: false,
    icon: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M12 3.5 14.8 9l6 .6-4.5 4 1.2 5.9L12 16.4 6.5 19.5l1.2-5.9-4.5-4 6-.6L12 3.5Z" strokeLinejoin="round" />
      </svg>
    ),
  },
];

export function SideNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="flex flex-col h-full">
      <nav className="flex flex-col gap-1 px-4" aria-label="Admin">
        {links.map((l) => {
          const active = l.exact ? pathname === l.href : pathname === l.href || pathname.startsWith(l.href + "/");
          return (
            <Link
              key={l.href}
              href={l.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`relative flex items-center gap-3 min-h-[48px] px-4 text-[13px] rounded-xl whitespace-nowrap transition-colors ${
                active ? "text-white bg-white/[0.08]" : "text-white/55 hover:text-white hover:bg-white/[0.05]"
              }`}
            >
              {active && <span className="absolute left-1 top-1/2 -translate-y-1/2 h-6 w-[3px] rounded-full bg-[#C9A96E]" />}
              <span className={active ? "text-[#C9A96E]" : "text-white/45"}>{l.icon}</span>
              {l.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto px-4 pt-4 pb-2 space-y-1">
        <button
          type="button"
          data-tour="guide"
          onClick={() => { onNavigate?.(); window.setTimeout(() => window.dispatchEvent(new Event("admin-guide")), onNavigate ? 350 : 0); }}
          className="w-full flex items-center gap-3 min-h-[48px] px-4 text-[14px] text-white/55 hover:text-white hover:bg-white/[0.05] rounded-xl"
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><circle cx="12" cy="12" r="8.500" /><path d="M9.700 9.500a2.400 2.400 0 1 1 3.400 2.200c-.8.4-1.100.9-1.100 1.800M12 16.300v.1" /></svg>
          Show me around
        </button>
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          onClick={onNavigate}
          className="flex items-center gap-3 min-h-[48px] px-4 text-[13px] text-white/55 hover:text-white hover:bg-white/[0.05] rounded-xl"
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M7 17 17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          View store
        </a>
        <LogoutButton />
      </div>
    </div>
  );
}
