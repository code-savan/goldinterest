import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter, Manrope, Playfair_Display } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/cart-context";
import { WishlistProvider } from "@/components/wishlist-context";
import { ToastProvider } from "@/components/toast";
import { AnnouncementBar } from "@/components/announcement-bar";
import { Header } from "@/components/header";
import { DeferredDrawers } from "@/components/deferred-drawers";
import { Footer } from "@/components/footer";
import { PageTransition } from "@/components/page-transition";
import { WhopLoader } from "@/components/whop-loader";
import { getBestsellerIds, getProducts, getSettings } from "@/lib/store";
import { buildNav } from "@/lib/collections";
import { getSiteContent } from "@/lib/site-content";
import { headers } from "next/headers";

// Cormorant is used by the logo only.
const cormorant = Cormorant_Garamond({ subsets: ["latin"], variable: "--font-cormorant", weight: ["300", "400"], display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
// Editorial accent for selected Women's headings.
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", style: ["normal", "italic"], display: "swap", preload: false });
const fonts = `${cormorant.variable} ${inter.variable} ${manrope.variable} ${playfair.variable}`;

export const viewport: Viewport = {
  themeColor: "#292725",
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

  const [settings, content, all, best] = await Promise.all([getSettings(), getSiteContent(), getProducts(true), getBestsellerIds()]);
  const nav = buildNav(all, best);
  return (
    <html lang="en" className={`${fonts} h-full antialiased`}>
      <head>
        <link rel="preconnect" href="https://images.unsplash.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
      </head>
      <body className="min-h-full flex flex-col bg-[#F8F7F4]">
        <WhopLoader />
        <ToastProvider>
          <CartProvider>
            <WishlistProvider>
              <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:z-[80] focus:top-2 focus:left-2 focus:bg-white focus:px-4 focus:py-3">Skip to content</a>
              <AnnouncementBar text={settings.announcement} />
              <Header nav={nav} email={content.contact.email} />
              <DeferredDrawers />
              <main id="main" className="flex-1">
                <PageTransition>{children}</PageTransition>
              </main>
              <Footer nav={nav} />
            </WishlistProvider>
          </CartProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
