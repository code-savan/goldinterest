"use client";

import { COUPON_KEY } from "@/components/coupon-strip";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useCart } from "@/components/cart-context";
import { PaymentIcons } from "@/components/payment-icons";
import { imageFor, money, sized } from "@/lib/product-utils";
import { SHIPPING } from "@/lib/shipping";

const FIELD = "mt-1.5 h-12 w-full border border-taupe bg-white px-4 text-base text-ink focus:border-ink focus:outline-none focus-visible:ring-1 focus-visible:ring-ink";
const LABEL = "block text-sm font-medium";

export default function CheckoutPage() {
  const { items, subtotal } = useCart();
  const [form, setForm] = useState({ email: "", name: "", address: "", city: "", zip: "", country: "United States" });
  const [promoInput, setPromoInput] = useState("");
  const [promo, setPromo] = useState<{ code: string; discount: number } | null>(null);
  const [promoState, setPromoState] = useState<"idle" | "checking" | "error">("idle");
  const [promoMsg, setPromoMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  const discount = promo?.discount ?? 0;
  const total = Math.max(0, subtotal - discount);

  const checkPromo = async (raw: string) => {
    const code = raw.trim().toUpperCase();
    if (!code) {
      setPromo(null);
      setPromoState("idle");
      setPromoMsg("");
      return;
    }
    setPromoState("checking");
    setPromoMsg("");
    try {
      const res = await fetch("/api/promos/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPromo(null);
        setPromoState("error");
        setPromoMsg(data.error || "That code is not valid.");
        return;
      }
      setPromo({ code: data.code, discount: data.discount });
      setPromoState("idle");
      setPromoMsg(`Code ${data.code} applied. You save $${Number(data.discount).toFixed(2)}.`);
    } catch {
      setPromo(null);
      setPromoState("error");
      setPromoMsg("Could not check that code. Try again.");
    }
  };

  // A code saved from the shop is filled in here.
  useEffect(() => {
    try { const c = localStorage.getItem(COUPON_KEY); if (c) setPromoInput(c); } catch {}
  }, []);

  useEffect(() => {
    if (debounce.current) clearTimeout(debounce.current);
    if (promo && promoInput.trim().toUpperCase() !== promo.code) setPromo(null);
    if (promoInput.trim().length < 3) {
      setPromoState((s) => (s === "checking" ? s : "idle"));
      if (promoInput.trim().length === 0) setPromoMsg("");
      return;
    }
    debounce.current = setTimeout(() => checkPromo(promoInput), 700);
    return () => {
      if (debounce.current) clearTimeout(debounce.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [promoInput, subtotal]);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-24 text-center sm:px-6">
        <h1 className="font-head text-3xl font-semibold tracking-tight">Checkout</h1>
        <p className="mt-3 text-muted">Your bag is empty.</p>
        <Link href="/collections/new-arrivals" className="mt-8 inline-flex h-12 items-center bg-ink px-8 text-sm font-medium text-white">Shop new arrivals</Link>
      </div>
    );
  }

  const pay = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          form,
          promoCode: promo?.code ?? "",
          items: items.map((i) => ({ id: i.product.id, size: i.size, color: i.color, quantity: i.quantity })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.purchaseUrl) {
        setError(data.error || "Could not start the payment. Please try again.");
        setBusy(false);
        return;
      }
      window.location.href = data.purchaseUrl;
    } catch {
      setError("Something went wrong. Please try again.");
      setBusy(false);
    }
  };

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="mx-auto max-w-[1200px] px-4 pb-20 pt-6 sm:px-6">
      <Link href="/cart" className="inline-flex min-h-11 items-center text-sm text-muted underline underline-offset-4 hover:text-ink">Back to bag</Link>
      <h1 className="mt-2 font-head text-3xl font-semibold tracking-tight">Checkout</h1>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_400px] lg:gap-16">
        <form onSubmit={pay} className="space-y-10">
          <fieldset>
            <legend className="font-head text-lg font-semibold">Contact and delivery</legend>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <label className={`${LABEL} sm:col-span-2`}>Email
                <input required type="email" autoComplete="email" value={form.email} onChange={set("email")} className={FIELD} />
              </label>
              <label className={`${LABEL} sm:col-span-2`}>Full name
                <input required autoComplete="name" value={form.name} onChange={set("name")} className={FIELD} />
              </label>
              <label className={`${LABEL} sm:col-span-2`}>Address
                <input required autoComplete="street-address" value={form.address} onChange={set("address")} className={FIELD} />
              </label>
              <label className={LABEL}>City and state or region
                <input required autoComplete="address-level2" value={form.city} onChange={set("city")} className={FIELD} />
              </label>
              <label className={LABEL}>ZIP or postal code
                <input required autoComplete="postal-code" value={form.zip} onChange={set("zip")} className={FIELD} />
              </label>
              <label className={`${LABEL} sm:col-span-2`}>Country
                <select value={form.country} onChange={set("country")} autoComplete="country-name" className={FIELD}>
                  {SHIPPING.countries.map((c) => <option key={c}>{c}</option>)}
                </select>
              </label>
            </div>
            {form.country === "Other" && <p className="mt-3 text-sm text-charcoal">Add your country at the end of the address line.</p>}
            <p className="mt-4 text-sm leading-6 text-muted">
              {SHIPPING.cost}. Your order takes {SHIPPING.production} to make, then it ships. <Link href="/shipping" target="_blank" className="underline underline-offset-4">Delivery times</Link>
            </p>
          </fieldset>

          <div>
            <label htmlFor="promo" className="font-head text-lg font-semibold">Discount code</label>
            <div className="mt-3 flex gap-2">
              <input
                id="promo"
                value={promoInput}
                autoComplete="off"
                autoCapitalize="characters"
                onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); checkPromo(promoInput); } }}
                className={FIELD.replace("mt-1.5 ", "")}
              />
              <button type="button" onClick={() => checkPromo(promoInput)} disabled={promoState === "checking" || promoInput.trim().length < 3} className="h-12 shrink-0 border border-ink px-6 text-sm font-medium transition-colors hover:bg-ink hover:text-white disabled:opacity-40">
                {promoState === "checking" ? "Checking" : "Apply"}
              </button>
            </div>
            <p role="status" className={`mt-2 text-sm ${promo ? "text-[#2f5a38]" : "text-[#8f2d22]"}`}>{promoState !== "checking" && promoMsg}</p>
            {promo && <button type="button" onClick={() => { setPromo(null); setPromoInput(""); setPromoMsg(""); try { localStorage.removeItem(COUPON_KEY); } catch {} }} className="h-11 text-sm underline underline-offset-4">Remove code</button>}
          </div>

          <div>
            {error && <p role="alert" className="mb-4 border border-[#8f2d22] bg-white p-4 text-sm text-[#8f2d22]">{error}</p>}
            <button disabled={busy || promoState === "checking"} className="h-14 w-full bg-ink text-base font-medium text-white transition-colors hover:bg-charcoal disabled:opacity-60">
              {busy ? "Opening secure payment" : `Continue to payment, ${money(total)}`}
            </button>
            <p className="mt-4 text-sm leading-6 text-muted">
              Payment is handled by Whop on the next page. By ordering you agree to our <Link href="/terms" target="_blank" className="underline underline-offset-4">terms</Link> and <Link href="/returns" target="_blank" className="underline underline-offset-4">returns policy</Link>.
            </p>
            <div className="mt-5"><PaymentIcons /></div>
          </div>
        </form>

        <aside className="order-first h-fit bg-stone p-5 sm:p-6 lg:sticky lg:top-36 lg:order-last" aria-labelledby="order">
          <h2 id="order" className="font-head text-lg font-semibold">Your order</h2>
          <ul className="mt-4 divide-y divide-taupe/50">
            {items.map((item) => (
              <li key={`${item.product.id}-${item.size}-${item.color}`} className="flex gap-4 py-4 text-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={sized(imageFor(item.product, item.color), 200)} alt="" className="h-20 w-16 shrink-0 bg-white object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="font-medium leading-5">{item.product.name}</p>
                  <p className="mt-1 text-muted">{[item.color, item.size, `Qty ${item.quantity}`].filter(Boolean).join(", ")}</p>
                </div>
                <span className="font-medium tabular-nums">{money(item.product.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="space-y-2 border-t border-taupe pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="tabular-nums">{money(subtotal)}</dd></div>
            {discount > 0 && <div className="flex justify-between text-[#2f5a38]"><dt>Discount {promo?.code}</dt><dd className="tabular-nums">-{money(discount)}</dd></div>}
            <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd>Free</dd></div>
            <div className="flex justify-between pt-2 text-lg font-semibold"><dt>Total</dt><dd className="tabular-nums">{money(total)}</dd></div>
          </dl>
          <p className="mt-4 text-sm text-muted">Need a hand? <Link href="/contact" className="underline underline-offset-4">Contact us</Link></p>
        </aside>
      </div>
    </div>
  );
}
