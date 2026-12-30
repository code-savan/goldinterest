import type { Metadata, Viewport } from "next";
import { Inter, Manrope, Playfair_Display } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/cart-context";
import { WishlistProvider } from "@/components/wishlist-context";
import { ToastProvider } from "@/components/toast";
import { AnnouncementBar } from "@/components/announcement-bar";
import { BottomNav } from "@/components/bottom-nav";
import { CouponStrip } from "@/components/coupon-strip";
import { Header } from "@/components/header";
import { DealPopup } from "@/components/deal-popup-lazy";
import { DeferredDrawers } from "@/components/deferred-drawers";
import { Footer } from "@/components/footer";
import { PageTransition } from "@/components/page-transition";
import { WhopLoader } from "@/components/whop-loader";
import { getBestsellerIds, getProducts, getPublicOffer, getSettings } from "@/lib/store";
import { buildNav } from "@/lib/collections";
import { DEAL_MAX, dealRunning, getSiteContent } from "@/lib/site-content";
import { headers } from "next/headers";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
// Editorial accent for selected Women's headings.
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", style: ["normal", "italic"], display: "swap", preload: false });
const fonts = `${inter.variable} ${manrope.variable} ${playfair.variable}`;

export const viewport: Viewport = {
  themeColor: "#3A2A2C",
  viewportFit: "cover",
  width: "device-width",
  initialScale: 1,
};

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.goldinterestofficial.com";
const siteTitle = "Gold Interest | Fashion, Wall Art and Home Décor";
const siteDescription =
  "Graphic fashion for women and everyone, with wallpapers, printable posters and framed wall art for the home. Free shipping on every order.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteTitle,
    template: "%s | Gold Interest",
  },
  description: siteDescription,
  keywords: ["graphic tees", "hoodies", "sweatshirts", "tote bags", "wallpapers", "printable posters", "framed wall art", "Gold Interest"],
  authors: [{ name: "Gold Interest" }],
  creator: "Gold Interest",
  icons: {
    icon: [{ url: "/icon", type: "image/png", sizes: "32x32" }],
    apple: [{ url: "/apple-icon", type: "image/png", sizes: "180x180" }],
  },
  openGraph: {
    type: "website",
    siteName: "Gold Interest",
    title: siteTitle,
    description: siteDescription,
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Gold Interest" }],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: ["/opengraph-image"],
  },
  robots: { index: true, follow: true },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const pathname = (await headers()).get("x-pathname") || "";
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return (
      <html lang="en" className={`${fonts} h-full antialiased`}>
        <body className="min-h-full bg-[#0E0E10]">{children}</body>
      </html>
    );
  }

  const [settings, content, all, best, offer] = await Promise.all([getSettings(), getSiteContent(), getProducts(true), getBestsellerIds(), getPublicOffer()]);
  // Bags are kept on the shopper's phone, so today's prices are handed over on every visit.
  const prices = Object.fromEntries(all.map((p) => [p.id, [p.price, p.oldPrice ?? null] as [number, number | null]]));
  const nav = buildNav(all, best);
  const dealItems = content.deal.on && dealRunning(content.deal)
    ? content.deal.productIds.flatMap((id) => all.find((p) => p.id === id) ?? []).slice(0, DEAL_MAX).map(({ id, slug, name, images, price, oldPrice }) => ({ id, slug, name, image: images[0], price, oldPrice }))
    : [];
  return (
    <html lang="en" className={`${fonts} h-full antialiased`}>
      <head>
        <link rel="preconnect" href="https://images.unsplash.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
      </head>
      <body className="min-h-full flex flex-col bg-background">
        <WhopLoader />
        <ToastProvider>
          <CartProvider prices={prices}>
            <WishlistProvider>
              <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:z-[80] focus:top-2 focus:left-2 focus:bg-white focus:px-4 focus:py-3">Skip to content</a>
              <AnnouncementBar text={settings.announcement} />
              <Header nav={nav} email={content.contact.email} />
              {offer && <CouponStrip offer={offer} />}
              <DeferredDrawers />
              {dealItems.length > 0 && <DealPopup deal={content.deal} items={dealItems} />}
              <main id="main" className="flex-1">
                <PageTransition>{children}</PageTransition>
              </main>
              <Footer nav={nav} />
              <BottomNav />
            </WishlistProvider>
          </CartProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
