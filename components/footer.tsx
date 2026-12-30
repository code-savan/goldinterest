import Link from "next/link";
import { Logo } from "./logo";
import { PaymentIcons } from "./payment-icons";
import type { NavData, NavLink } from "@/lib/collections";
import { DEFAULT_CONTACT, DEFAULT_FOOTER, DEFAULT_SOCIALS, getSiteContent, type SocialNetwork } from "@/lib/site-content";

const ICON_CLS =
  "w-11 h-11 rounded-full border border-white/20 flex items-center justify-center text-white/70 hover:text-white hover:border-white/30 hover:bg-white/5 transition-all";

function SocialIcon({ network }: { network: SocialNetwork }) {
  switch (network) {
    case "instagram":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4.2" />
          <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "tiktok":
      return (
        <svg width="15" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.11V8.93a6.27 6.27 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.2a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.75a8.2 8.2 0 0 0 4.76 1.52V6.84a4.83 4.83 0 0 1-1-0.15Z" />
        </svg>
      );
    case "pinterest":
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 0C5.373 0 0 5.373 0 12c0 4.9 3 9.1 7.3 10.9-.1-.9-.2-2.3 0-3.3.2-.9 1.3-5.5 1.3-5.5s-.3-.7-.3-1.6c0-1.5.9-2.6 2-2.6.9 0 1.4.7 1.4 1.5 0 .9-.6 2.3-.9 3.5-.3 1.1.6 2 1.7 2 2 0 3.6-2.1 3.6-5.2 0-2.7-1.9-4.6-4.7-4.6-3.2 0-5.1 2.4-5.1 4.9 0 .9.3 1.9.8 2.5.1.1.1.2.1.3l-.3 1.2c0 .2-.1.2-.3.1-1.1-.5-1.8-2.1-1.8-3.4 0-2.7 2-5.3 5.7-5.3 3.1 0 5.4 2.2 5.4 5.1 0 3-1.9 5.5-4.5 5.5-1 0-1.8-.5-2.1-1l-.7 2.6c-.2 1-.9 2.2-1.4 3 .9.3 1.9.4 2.9.4 6.627 0 12-5.373 12-12S18.627 0 12 0Z" />
        </svg>
      );
    case "facebook":
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
          <path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.3 0-1.1-.1-2-.1-2 0-3.4 1.2-3.4 3.5V11H8.5v3H11v7h2.5Z" />
        </svg>
      );
    case "youtube":
      return (
        <svg width="16" height="11" viewBox="0 0 24 16" fill="none">
          <path d="M23.5 2.3c-.2-.9-.9-1.6-1.8-1.8C19.9 0 12 0 12 0S4.1 0 2.3.5C1.4.7.7 1.4.5 2.3 0 4.2 0 8 0 8s0 3.8.5 5.7c.2.9.9 1.6 1.8 1.8C4.1 16 12 16 12 16s7.9 0 9.7-.5c.9-.2 1.6-.9 1.8-1.8.5-1.9.5-5.7.5-5.7s0-3.8-.5-5.7Z" fill="currentColor" />
          <path d="M9.7 11.2 15.5 8 9.7 4.8v6.4Z" fill="#231B1C" />
        </svg>
      );
    case "x":
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
          <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-6.4L6.4 22H3.3l7.3-8.3L1.6 2H8l4.4 5.9L18.9 2Zm-1.1 18h1.7L7 3.8H5.2L17.8 20Z" />
        </svg>
      );
  }
}

const NETWORK_LABELS: Record<SocialNetwork, string> = {
  instagram: "Instagram",
  tiktok: "TikTok",
  pinterest: "Pinterest",
  facebook: "Facebook",
  youtube: "YouTube",
  x: "X",
};

const HELP: NavLink[] = [
  { label: "Help & FAQs", href: "/help" },
  { label: "Shipping Information", href: "/shipping" },
  { label: "Returns and Refunds", href: "/returns" },
  { label: "Find an order", href: "/account" },
];

const COMPANY: NavLink[] = [
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms and Conditions", href: "/terms" },
];

function Column({ title, links }: { title: string; links: NavLink[] }) {
  return (
    <nav aria-label={title}>
      <h2 className="mb-3 font-head text-sm font-semibold text-white">{title}</h2>
      <ul>
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="inline-block py-1.5 text-sm text-white/70 transition-colors hover:text-white">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export async function Footer({ nav }: { nav: NavData }) {
  let contact = DEFAULT_CONTACT;
  let footer = DEFAULT_FOOTER;
  let socials = DEFAULT_SOCIALS;
  try {
    const content = await getSiteContent();
    contact = content.contact;
    footer = content.footer;
    socials = content.socials;
  } catch {}

  const visible = socials.links.filter((l) => l.active && l.url.trim() !== "");
  const shop: NavLink[] = [
    ...(nav.newArrivals ? [{ label: "New Arrivals", href: "/collections/new-arrivals" }] : []),
    ...(nav.bestsellers ? [{ label: "Bestsellers", href: "/collections/bestsellers" }] : []),
    ...(nav.sale ? [{ label: "Sale", href: "/collections/sale" }] : []),
    ...nav.fashion.map((g) => ({ label: g.title, href: g.href })),
    ...nav.decor,
  ];

  return (
    <footer className="safe-pb bg-ink text-white">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 py-12 md:grid-cols-3 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:py-16">
          <div className="col-span-2 md:col-span-3 lg:col-span-1">
            <Logo onDark />
            <p className="mt-5 max-w-sm text-sm leading-6 text-white/70">{footer.blurb}</p>
            <p className="mt-4 text-sm text-white/70">
              <a href={`mailto:${contact.email}`} className="inline-block py-1.5 text-white underline underline-offset-4">
                {contact.email}
              </a>
              <br />
              {contact.hours}
            </p>
            {visible.length > 0 && (
              <div className="mt-5 flex gap-3">
                {visible.map((l) => (
                  <a key={l.id} href={l.url} target="_blank" rel="noreferrer" aria-label={NETWORK_LABELS[l.network]} className={ICON_CLS}>
                    <SocialIcon network={l.network} />
                  </a>
                ))}
              </div>
            )}
          </div>
          <Column title="Shop" links={shop} />
          <Column title="Help" links={HELP} />
          <Column title="Gold Interest" links={COMPANY} />
        </div>

        <div className="flex flex-col gap-5 border-t border-white/15 py-8 text-xs leading-5 text-white/60 md:flex-row md:items-center md:justify-between">
          <div>
            <p>© {new Date().getFullYear()} Gold Interest. All rights reserved.</p>
            <p>{footer.bottomNote}</p>
          </div>
          <PaymentIcons />
        </div>
      </div>
    </footer>
  );
}
