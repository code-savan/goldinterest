"use client";

import Link from "next/link";
import { useCart } from "./cart-context";
import { Drawer } from "./drawer";
import { Quantity } from "./quantity";
import { categoryLabels } from "@/lib/products";
import { imageFor, money, sized } from "@/lib/product-utils";

export function CartDrawer() {
  const { items, isOpen, setIsOpen, updateQuantity, removeItem, subtotal, count } = useCart();
  const close = () => setIsOpen(false);

  return (
    <Drawer
      open={isOpen}
      onClose={close}
      title={count ? `Your bag (${count})` : "Your bag"}
      footer={
        items.length > 0 && (
          <>
            <div className="flex justify-between font-medium">
              <span>Subtotal</span>
              <span className="tabular-nums">{money(subtotal)}</span>
            </div>
            <p className="mt-1 text-sm text-muted">Shipping is free.</p>
            <Link href="/checkout" onClick={close} className="mt-4 flex h-13 items-center justify-center bg-ink text-sm font-medium text-white transition-colors hover:bg-charcoal">
              Checkout
            </Link>
            <Link href="/cart" onClick={close} className="mt-1 flex h-11 items-center justify-center text-sm underline underline-offset-4">
              View bag
            </Link>
          </>
        )
      }
    >
      {items.length === 0 ? (
        <div className="py-16 text-center">
          <p className="font-head text-lg font-semibold">Your bag is empty</p>
          <p className="mt-2 text-sm text-muted">Pieces you add will show up here.</p>
          <Link href="/collections/new-arrivals" onClick={close} className="mt-6 inline-flex h-12 items-center border border-ink px-8 text-sm font-medium transition-colors hover:bg-ink hover:text-white">
            Shop new arrivals
          </Link>
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {items.map((item) => (
            <li key={`${item.product.id}-${item.size}-${item.color}`} className="flex gap-4 py-5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={sized(imageFor(item.product, item.color), 240)} alt="" className="h-[120px] w-24 shrink-0 bg-stone object-cover" />
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex justify-between gap-3">
                  <Link href={`/product/${item.product.slug}`} onClick={close} className="text-sm font-medium leading-5 hover:underline">{item.product.name}</Link>
                  <span className="text-sm font-medium tabular-nums">{money(item.product.price * item.quantity)}</span>
                </div>
                <p className="mt-1 text-sm text-muted">{[item.color, item.size].filter(Boolean).join(", ") || categoryLabels[item.product.category]}</p>
                <div className="mt-auto flex items-center justify-between pt-3">
                  <Quantity value={item.quantity} label={item.product.name} onChange={(n) => updateQuantity(item.product.id, n, item.size, item.color)} />
                  <button onClick={() => removeItem(item.product.id, item.size, item.color)} aria-label={`Remove ${item.product.name}`} className="h-11 text-sm text-muted underline underline-offset-4 hover:text-ink">Remove</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Drawer>
  );
}
