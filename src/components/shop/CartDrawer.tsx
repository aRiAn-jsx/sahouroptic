"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { cartTotal, useHydrated, useShop } from "@/lib/store";
import { faNum, toman } from "@/lib/format";
import { getProduct } from "@/lib/products";
import { GlassesSVG } from "../GlassesSVG";
import { ProductThumb } from "./ProductThumb";
import type { CartItem } from "@/lib/store";

export function CartItemThumb({ item }: { item: CartItem }) {
  const product = item.slug ? getProduct(item.slug) : undefined;
  if (item.config) return <GlassesSVG config={item.config} className="w-full" />;
  if (product) return <ProductThumb product={product} className="max-h-12" />;
  return null;
}

export function CartDrawer() {
  const hydrated = useHydrated();
  const { cart, cartOpen, setCartOpen, setQty, remove } = useShop();
  const open = hydrated && cartOpen;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
          />
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 34 }}
            className="fixed inset-y-0 left-0 z-[71] flex w-full max-w-md flex-col border-r border-line bg-canvas-2"
            aria-label="سبد خرید"
          >
            <div className="flex items-center justify-between border-b border-line p-5">
              <h2 className="flex items-center gap-2 text-lg font-black">
                <ShoppingBag className="size-5" /> سبد خرید
              </h2>
              <button onClick={() => setCartOpen(false)} className="rounded-full p-2 text-mute hover:text-fg" aria-label="بستن">
                <X className="size-5" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {cart.length === 0 && (
                <div className="grid h-full place-items-center text-center text-mute">
                  <div>
                    <p className="mb-4">سبد شما خالی است.</p>
                    <Link href="/shop" onClick={() => setCartOpen(false)} className="text-fg underline underline-offset-8">
                      رفتن به فروشگاه
                    </Link>
                  </div>
                </div>
              )}
              {cart.map((item) => (
                <motion.div layout key={item.key} className="flex gap-4 rounded-2xl border border-line bg-panel p-3">
                  <div className="grid h-20 w-24 shrink-0 place-items-center rounded-xl bg-preview p-2">
                    <CartItemThumb item={item} />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className="line-clamp-2 text-sm font-medium">{item.name}</p>
                    {item.note && <p className="mt-0.5 line-clamp-1 text-xs text-mute">{item.note}</p>}
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="flex items-center gap-1 rounded-full border border-line">
                        <button className="p-1.5" onClick={() => setQty(item.key, item.qty + 1)} aria-label="افزایش">
                          <Plus className="size-3.5" />
                        </button>
                        <span className="w-5 text-center text-sm">{faNum(item.qty)}</span>
                        <button className="p-1.5" onClick={() => setQty(item.key, item.qty - 1)} aria-label="کاهش">
                          <Minus className="size-3.5" />
                        </button>
                      </div>
                      <span className="text-sm">{toman(item.price * item.qty)}</span>
                    </div>
                  </div>
                  <button onClick={() => remove(item.key)} className="self-start p-1 text-mute hover:text-ember" aria-label="حذف">
                    <Trash2 className="size-4" />
                  </button>
                </motion.div>
              ))}
            </div>

            {cart.length > 0 && (
              <div className="space-y-3 border-t border-line p-5">
                <div className="flex justify-between text-sm text-mute">
                  <span>ارسال</span>
                  <span>پس از هماهنگی</span>
                </div>
                <div className="flex justify-between text-lg font-black">
                  <span>جمع کل</span>
                  <span>{toman(cartTotal(cart))}</span>
                </div>
                <Link
                  href="/cart"
                  onClick={() => setCartOpen(false)}
                  className="prism-bg block rounded-2xl py-4 text-center font-black text-canvas transition hover:brightness-110"
                >
                  ادامه و ثبت سفارش
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
