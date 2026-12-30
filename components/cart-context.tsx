"use client";

import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from "react";
import type { Product } from "@/lib/products";
import { trackWhop } from "./whop-pixel";

export type CartItem = {
  product: Product;
  quantity: number;
  size?: string;
  color?: string;
};

type CartContextType = {
  items: CartItem[];
  addItem: (product: Product, opts?: { size?: string; color?: string; quantity?: number }) => void;
  removeItem: (productId: string, size?: string, color?: string) => void;
  updateQuantity: (productId: string, quantity: number, size?: string, color?: string) => void;
  clearCart: () => void;
  count: number;
  subtotal: number;
  isOpen: boolean;
  setIsOpen: (v: boolean) => void;
};

const CART_KEY = "goldinterest-cart";
const LEGACY_CART_KEY = "goldlifestyle-cart";

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children, prices }: { children: ReactNode; prices?: Record<string, [number, number | null]> }) {
  const [stored, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  // A price the owner has changed since the item went in the bag is shown as it is now.
  const items = useMemo(() => stored.map((i) => {
    const now = prices?.[i.product.id];
    return now ? { ...i, product: { ...i.product, price: now[0], oldPrice: now[1] ?? undefined } } : i;
  }), [stored, prices]);

  useEffect(() => {
    const saved = localStorage.getItem(CART_KEY) ?? localStorage.getItem(LEGACY_CART_KEY);
    if (saved) {
      try {
        setItems(JSON.parse(saved));
      } catch {}
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  const addItem: CartContextType["addItem"] = (product, opts) => {
    setItems((prev) => {
      const key = `${product.id}-${opts?.size ?? ""}-${opts?.color ?? ""}`;
      const idx = prev.findIndex((i) => `${i.product.id}-${i.size ?? ""}-${i.color ?? ""}` === key);
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + (opts?.quantity ?? 1) };
        return next;
      }
      trackWhop("add_to_cart", { value: product.price, currency: "USD" });
      return [...prev, { product, quantity: opts?.quantity ?? 1, size: opts?.size, color: opts?.color }];
    });
  };

  const removeItem = (productId: string, size?: string, color?: string) => {
    setItems((prev) => prev.filter((i) => !(i.product.id === productId && i.size === size && i.color === color)));
  };

  const updateQuantity = (productId: string, quantity: number, size?: string, color?: string) => {
    if (quantity <= 0) return removeItem(productId, size, color);
    setItems((prev) =>
      prev.map((i) => (i.product.id === productId && i.size === size && i.color === color ? { ...i, quantity } : i))
    );
  };

  const clearCart = () => setItems([]);

  const count = items.reduce((a, b) => a + b.quantity, 0);
  const subtotal = items.reduce((a, b) => a + b.product.price * b.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQuantity, clearCart, count, subtotal, isOpen, setIsOpen }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
