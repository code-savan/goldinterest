"use client";

import Link from "next/link";
import { useCart } from "./cart-context";
import { Drawer } from "./drawer";
import { useWishlist } from "./wishlist-context";
import { money, sized, sizesFor } from "@/lib/product-utils";

export function WishlistDrawer() {
  const { items, isOpen, setIsOpen, remove } = useWishlist();
  const { addItem, setIsOpen: openBag } = useCart();
  const close = () => setIsOpen(false);
  const action = "flex h-11 flex-1 items-center justify-center bg-ink px-3 text-sm font-medium text-white transition-colors hover:bg-charcoal";

  return (
    <Drawer open={isOpen} onClose={close} title={items.length ? `Wishlist (${items.length})` : "Wishlist"}>
      {items.length === 0 ? (
        <div className="py-16 text-center">
          <p className="font-head text-lg font-semibold">Nothing saved yet</p>
          <p className="mt-2 text-sm text-muted">Tap the heart on any product to keep it here.</p>
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {items.map((product) => {
            const color = product.colors[0]?.name;
            const sizes = sizesFor(product, color);
            const needsChoice = sizes.length > 1 || product.colors.length > 1;
            return (
              <li key={product.id} className="flex gap-4 py-5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={sized(product.images[0], 240)} alt="" className="h-[120px] w-24 shrink-0 bg-stone object-cover" />
                <div className="flex min-w-0 flex-1 flex-col">
                  <Link href={`/product/${product.slug}`} onClick={close} className="text-sm font-medium leading-5 hover:underline">{product.name}</Link>
                  <p className="mt-1 text-sm tabular-nums">{money(product.price)}</p>
                  <div className="mt-auto flex items-center gap-4 pt-3">
                    {needsChoice ? (
                      <Link href={`/product/${product.slug}`} onClick={close} className={action}>Choose options</Link>
                    ) : (
                      <button onClick={() => { addItem(product, { color, size: sizes[0] }); close(); openBag(true); }} className={action}>Add to bag</button>
                    )}
                    <button onClick={() => remove(product.id)} aria-label={`Remove ${product.name}`} className="h-11 text-sm text-muted underline underline-offset-4 hover:text-ink">Remove</button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Drawer>
  );
}
