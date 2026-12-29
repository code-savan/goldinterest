"use client";

import Link from "next/link";
import { useCart } from "@/components/cart-context";
import { Quantity } from "@/components/quantity";
import { categoryLabels } from "@/lib/products";
import { imageFor, money, sized } from "@/lib/product-utils";

export default function CartPage() {
  const { items, updateQuantity, removeItem, subtotal } = useCart();

  if (items.length === 0)
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-24 text-center sm:px-6">
        <h1 className="font-head text-3xl font-semibold tracking-tight">Your bag is empty</h1>
        <p className="mt-3 text-muted">Pieces you add will show up here.</p>
        <Link href="/collections/new-arrivals" className="mt-8 inline-flex h-12 items-center bg-ink px-8 text-sm font-medium text-white transition-colors hover:bg-charcoal">
          Shop new arrivals
        </Link>
      </div>
    );

  return (
    <div className="mx-auto max-w-[1200px] px-4 pb-20 pt-8 sm:px-6">
      <h1 className="font-head text-3xl font-semibold tracking-tight">Your bag</h1>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_360px] lg:gap-16">
        <ul className="divide-y divide-border border-y border-border">
          {items.map((item) => (
            <li key={`${item.product.id}-${item.size}-${item.color}`} className="flex gap-4 py-6 sm:gap-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={sized(imageFor(item.product, item.color), 320)} alt="" className="h-[130px] w-[104px] shrink-0 bg-stone object-cover sm:h-40 sm:w-32" />
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex justify-between gap-4">
                  <Link href={`/product/${item.product.slug}`} className="font-medium hover:underline">{item.product.name}</Link>
                  <span className="font-medium tabular-nums">{money(item.product.price * item.quantity)}</span>
                </div>
                <p className="mt-1 text-sm text-muted">{[item.color, item.size].filter(Boolean).join(", ") || categoryLabels[item.product.category]}</p>
                {item.quantity > 1 && <p className="mt-1 text-sm text-muted">{money(item.product.price)} each</p>}
                <div className="mt-auto flex items-center gap-6 pt-4">
                  <Quantity value={item.quantity} label={item.product.name} onChange={(n) => updateQuantity(item.product.id, n, item.size, item.color)} />
                  <button onClick={() => removeItem(item.product.id, item.size, item.color)} aria-label={`Remove ${item.product.name}`} className="h-11 text-sm text-muted underline underline-offset-4 hover:text-ink">Remove</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <section aria-labelledby="summary" className="h-fit bg-stone p-6 lg:sticky lg:top-36">
          <h2 id="summary" className="font-head text-lg font-semibold">Order summary</h2>
          <dl className="mt-5 space-y-3">
            <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="tabular-nums">{money(subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd>Free</dd></div>
            <div className="flex justify-between border-t border-taupe pt-3 text-lg font-semibold"><dt>Total</dt><dd className="tabular-nums">{money(subtotal)}</dd></div>
          </dl>
          <Link href="/checkout" className="mt-6 flex h-13 items-center justify-center bg-ink text-sm font-medium text-white transition-colors hover:bg-charcoal">Checkout</Link>
          <p className="mt-4 text-sm leading-6 text-muted">
            All sales are final unless an item arrives damaged, faulty or wrong. <Link href="/returns" className="underline underline-offset-4">Read the policy</Link>
          </p>
        </section>
      </div>
    </div>
  );
}
