import type { Product } from "@/lib/products";

export const money = (n: number) => `$${n.toFixed(2)}`;

/** Sizes made in the chosen colour. */
export const sizesFor = (p: Product, color?: string): string[] =>
  p.colors.find((c) => c.name === color)?.sizes ?? p.sizes ?? [];

export const imageFor = (p: Product, color?: string) =>
  p.colors.find((c) => c.name === color)?.image ?? p.images[0];

/** Right-sized Unsplash variant; anything else passes through. */
export function sized(url: string | undefined, w = 720): string {
  if (!url) return "";
  if (!/unsplash\.com|imgix\.net/.test(url)) return url;
  return `${url.split("?")[0]}?auto=format&fit=crop&w=${w}&q=65`;
}

/** Groups the many supplier colour names into the few a shopper filters by. */
export function colorFamily(hex: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return "Other";
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (d) h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h *= 60;
  if (l < 0.1) return "Black";
  if (l > 0.97) return "White";
  if (d < 0.06) return l < 0.3 ? "Black" : l > 0.9 ? "White" : "Grey";
  if (h >= 200 && h < 260) return "Blue";
  if (h >= 70 && h < 180) return "Green";
  if (h >= 260 && h < 345) return "Pink";
  if (l > 0.8) return h < 20 || h >= 345 ? "Pink" : "Cream";
  if (h < 14 || h >= 345) return s > 0.55 ? (l > 0.5 ? "Pink" : "Red") : "Pink";
  if (h >= 14 && h < 50 && (s < 0.6 || l < 0.35)) return l > 0.7 ? "Cream" : "Brown";
  return h < 45 ? "Orange" : "Yellow";
}

export const FAMILY_SWATCH: Record<string, string> = {
  Black: "#171717", White: "#ffffff", Grey: "#8d8a86", Cream: "#f0e4cf", Brown: "#7c5a42", Pink: "#e2b1ab",
  Red: "#a53a2e", Orange: "#c97a3d", Yellow: "#d9b24a", Green: "#5c7050", Blue: "#26304a", Other: "#cccccc",
};
