"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { GlassesConfig } from "./options";

export interface CartItem {
  key: string;
  slug?: string;
  name: string;
  price: number;
  qty: number;
  config?: GlassesConfig;
  note?: string;
}

interface ShopState {
  cart: CartItem[];
  wishlist: string[];
  cartOpen: boolean;
  add: (item: Omit<CartItem, "qty">, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  toggleWish: (slug: string) => void;
  setCartOpen: (open: boolean) => void;
}

export const useShop = create<ShopState>()(
  persist(
    (set) => ({
      cart: [],
      wishlist: [],
      cartOpen: false,
      add: (item, qty = 1) =>
        set((s) => {
          const existing = s.cart.find((c) => c.key === item.key);
          const cart = existing
            ? s.cart.map((c) => (c.key === item.key ? { ...c, qty: c.qty + qty } : c))
            : [...s.cart, { ...item, qty }];
          return { cart, cartOpen: true };
        }),
      setQty: (key, qty) =>
        set((s) => ({
          cart: s.cart
            .map((c) => (c.key === key ? { ...c, qty: Math.max(0, qty) } : c))
            .filter((c) => c.qty > 0),
        })),
      remove: (key) => set((s) => ({ cart: s.cart.filter((c) => c.key !== key) })),
      clear: () => set({ cart: [] }),
      toggleWish: (slug) =>
        set((s) => ({
          wishlist: s.wishlist.includes(slug)
            ? s.wishlist.filter((w) => w !== slug)
            : [...s.wishlist, slug],
        })),
      setCartOpen: (cartOpen) => set({ cartOpen }),
    }),
    {
      name: "mashahir-shop",
      partialize: (s) => ({ cart: s.cart, wishlist: s.wishlist }),
    },
  ),
);

/** true after the first client render, so persisted values never cause hydration mismatches */
const noopSubscribe = () => () => {};
export function useHydrated() {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

export const cartTotal = (cart: CartItem[]) => cart.reduce((s, c) => s + c.price * c.qty, 0);
export const cartCount = (cart: CartItem[]) => cart.reduce((s, c) => s + c.qty, 0);
