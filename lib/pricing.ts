/** Shared price maths, used by the shop, the admin and the server. */

export const cents = (n: number) => Math.round(n * 100) / 100;

/** The price after taking a percentage off the normal price. */
export const lessPercent = (normal: number, percent: number) => cents(normal * (1 - percent / 100));

/** Whole percentage off, or 0 when the item is not reduced. */
export function percentOff(p: { price: number; oldPrice?: number | null }): number {
  if (p.oldPrice == null || !(p.oldPrice > p.price) || p.price < 0) return 0;
  return Math.max(1, Math.round((1 - p.price / p.oldPrice) * 100));
}

export const onSale = (p: { price: number; oldPrice?: number | null }) => percentOff(p) > 0;
