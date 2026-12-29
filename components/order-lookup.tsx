"use client";

import Link from "next/link";
import { useState } from "react";
import { useWishlist } from "./wishlist-context";
import { money } from "@/lib/product-utils";

const STATUS: Record<string, string> = {
  pending: "Waiting for payment to be confirmed",
  paid: "Paid. Your order is in the queue to be made",
  preparing: "Being made",
  shipped: "Shipped",
  delivered: "Delivered",
  failed: "The payment did not go through",
  refunded: "Refunded",
  cancelled: "Cancelled",
};

const FIELD = "mt-1.5 h-12 w-full border border-taupe bg-white px-4 text-base text-ink focus:border-ink focus:outline-none focus-visible:ring-1 focus-visible:ring-ink";

type Found = { status: string; total: number; placed: string | null };

export function OrderLookup() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [found, setFound] = useState<Found | null>(null);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    setFound(null);
    try {
      const res = await fetch("/api/orders/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: data.get("id"), email: data.get("email") }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok) setFound(body);
      else setError(body.error || "Something went wrong. Please try again.");
    } catch {
      setError("We could not reach the store. Check your connection and try again.");
    }
    setBusy(false);
  };

  return (
    <div>
      <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium text-ink">
          Order number
          <input name="id" required autoComplete="off" autoCapitalize="none" spellCheck={false} className={FIELD} />
        </label>
        <label className="block text-sm font-medium text-ink">
          Email
          <input name="email" type="email" required autoComplete="email" className={FIELD} />
        </label>
        <button disabled={busy} className="h-12 bg-ink px-8 text-sm font-medium text-white transition-colors hover:bg-charcoal disabled:opacity-60 sm:justify-self-start">
          {busy ? "Looking" : "Find order"}
        </button>
      </form>
      <div role="status" className="mt-5">
        {error && <p className="text-[#8f2d22]">{error}</p>}
        {found && (
          <div className="border border-border bg-white p-5">
            <p className="font-head text-lg font-semibold text-ink">{STATUS[found.status] ?? found.status}</p>
            <p className="mt-1 text-sm text-muted">
              {found.placed ? `Placed ${new Date(found.placed).toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" })}. ` : ""}
              Total {money(found.total)}.
            </p>
          </div>
        )}
      </div>
      <p className="mt-2 text-sm text-muted">
        Lost your order number? <Link href="/contact">Contact us</Link> from the email you ordered with.
      </p>
    </div>
  );
}

export function WishlistLink() {
  const { count, setIsOpen } = useWishlist();
  return (
    <section className="border-t border-border pt-8">
      <h2>Wishlist</h2>
      <p>{count ? `You have ${count} saved ${count === 1 ? "piece" : "pieces"} on this device.` : "Tap the heart on any product to save it here."}</p>
      {count > 0 && (
        <button onClick={() => setIsOpen(true)} className="mt-4 h-12 border border-ink px-8 text-sm font-medium text-ink transition-colors hover:bg-ink hover:text-white">
          Open wishlist
        </button>
      )}
    </section>
  );
}
