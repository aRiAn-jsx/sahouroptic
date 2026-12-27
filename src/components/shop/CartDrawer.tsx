"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpLeft, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { cartCount, cartTotal, useHydrated, useShop } from "@/lib/store";
import { faNum, toman } from "@/lib/format";
import {useCatalog} from "@/lib/useCatalog";

import { getProductCardPhoto } from "@/lib/productCard";
import { GlassesSVG } from "../GlassesSVG";
import { DrawerInstallmentNotice } from "./PaymentMethodsPanel";
import { ProductThumb } from "./ProductThumb";
import type { CartItem } from "@/lib/store";

export function CartItemThumb({ item }: { item: CartItem }) {
  const {products}=useCatalog();
  const getProduct=(slug:string)=>products.find(p=>p.slug===slug);
  const product = item.slug ? getProduct(item.slug) : undefined;
  if (item.config) return <GlassesSVG config={item.config} className="w-full" />;
  const photo = item.slug ? getProductCardPhoto(item.slug) : undefined;
  if (photo) {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-lg">
        <Image
          src={photo.src}
          alt={item.name}
          fill
          sizes="88px"
          className="object-cover"
        />
      </div>
    );
  }
  if (product) return <ProductThumb product={product} className="max-h-12" />;
  return null;
}

export function CartDrawer() {
  const hydrated = useHydrated();
  const { cart, cartOpen, setCartOpen, setQty, remove } = useShop();
  const open = hydrated && cartOpen;
  const totalQty = hydrated ? cartCount(cart) : 0;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCartOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setCartOpen]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-[70] bg-[#1f2b23]/35 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            className="fixed inset-y-0 left-0 z-[71] flex w-full max-w-md flex-col border-r border-[#2d382e]/14 bg-[#faf9f6] text-[#1b1b19] shadow-[20px_0_60px_-15px_rgba(27,36,29,0.22)]"
            aria-label="سبد خرید"
          >
            <div className="flex items-center justify-between border-b border-[#2d382e]/12 bg-[#f2f0eb]/70 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-full bg-[#2f563e]/12 text-[#2f563e]">
                  <ShoppingBag className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-base font-extrabold text-[#1b1b19]">سبد خرید</h2>
                  <p className="text-xs text-[#5d6359]">
                    {totalQty > 0 ? `${faNum(totalQty)} کالا در سبد شما` : "سبد شما در حال حاضر خالی است"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="grid size-9 cursor-pointer place-items-center rounded-full border border-[#2d382e]/12 bg-white text-[#485249] transition hover:border-[#2f563e]/35 hover:bg-[#eaf2ec] hover:text-[#2f563e]"
                aria-label="بستن سبد خرید"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {cart.length === 0 && (
                <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
                  <span className="grid size-16 place-items-center rounded-full bg-[#e9f1eb] text-[#2f563e]">
                    <ShoppingBag className="size-7" strokeWidth={1.6} aria-hidden="true" />
                  </span>
                  <div className="space-y-1.5">
                    <p className="text-base font-bold text-[#1b1b19]">هنوز عینکی انتخاب نکرده‌اید</p>
                    <p className="max-w-xs text-sm leading-6 text-[#5d6359]">
                      مدل‌های طبی، آفتابی و بلوکنترل ساهور را در فروشگاه ببینید.
                    </p>
                  </div>
                  <Link
                    href="/shop"
                    onClick={() => setCartOpen(false)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#2f563e] px-6 py-3 text-sm font-bold text-[#faf9f6] shadow-sm transition hover:bg-[#3f7052]"
                  >
                    مشاهدهٔ فروشگاه
                    <ArrowUpLeft className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              )}

              {cart.map((item) => (
                <motion.div
                  layout
                  key={item.key}
                  className="flex gap-3.5 rounded-2xl border border-[#2d382e]/10 bg-white p-3 shadow-[0_6px_20px_-14px_rgba(27,36,29,0.18)]"
                >
                  <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#f2f0eb] p-1">
                    <CartItemThumb item={item} />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      {item.slug ? (
                        <Link
                          href={`/shop/${item.slug}`}
                          onClick={() => setCartOpen(false)}
                          className="line-clamp-2 text-sm font-bold text-[#1b1b19] transition hover:text-[#2f563e]"
                        >
                          {item.name}
                        </Link>
                      ) : (
                        <p className="line-clamp-2 text-sm font-bold text-[#1b1b19]">{item.name}</p>
                      )}
                      <button
                        type="button"
                        onClick={() => remove(item.key)}
                        className="shrink-0 cursor-pointer rounded-full p-1.5 text-[#7a8076] transition hover:bg-[#fceee9] hover:text-[#b4432a]"
                        aria-label={`حذف ${item.name}`}
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                    {item.note && <p className="mt-0.5 line-clamp-1 text-xs text-[#63695f]">{item.note}</p>}
                    <div className="mt-auto flex items-center justify-between pt-2.5">
                      <div className="inline-flex items-center gap-1 rounded-full border border-[#2d382e]/14 bg-[#f2f0eb] p-0.5">
                        <button
                          type="button"
                          className="grid size-7 cursor-pointer place-items-center rounded-full text-[#2c342e] transition hover:bg-[#2f563e]/12 hover:text-[#2f563e]"
                          onClick={() => setQty(item.key, item.qty + 1)}
                          aria-label="افزایش تعداد"
                        >
                          <Plus className="size-3.5" aria-hidden="true" />
                        </button>
                        <span className="w-6 text-center text-xs font-bold tabular-nums text-[#1b1b19]">
                          {faNum(item.qty)}
                        </span>
                        <button
                          type="button"
                          className="grid size-7 cursor-pointer place-items-center rounded-full text-[#2c342e] transition hover:bg-[#2f563e]/12 hover:text-[#2f563e]"
                          onClick={() => setQty(item.key, item.qty - 1)}
                          aria-label="کاهش تعداد"
                        >
                          <Minus className="size-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <span className="text-sm font-extrabold tabular-nums text-[#1b1b19]">
                        {toman(item.price * item.qty)}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {cart.length > 0 && (
              <div className="space-y-3 border-t border-[#2d382e]/12 bg-[#f2f0eb]/85 p-5">
                <div className="flex justify-between text-xs font-medium text-[#5a6056]">
                  <span>تنظیم فریم و ارسال</span>
                  <span className="text-[#2f563e]">با هماهنگی ساهور</span>
                </div>
                <div className="flex items-baseline justify-between border-t border-[#2d382e]/10 pt-3">
                  <span className="text-sm font-bold text-[#3f443d]">جمع کل سفارش</span>
                  <strong className="text-lg font-extrabold tabular-nums text-[#1b1b19]">
                    {toman(cartTotal(cart))}
                  </strong>
                </div>
                <DrawerInstallmentNotice total={cartTotal(cart)} />
                <Link
                  href="/cart"
                  onClick={() => setCartOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#2f563e] py-3.5 text-sm font-extrabold text-[#faf9f6] shadow-md shadow-[#2f563e]/18 transition hover:bg-[#3f7052]"
                >
                  ادامه و ثبت سفارش
                  <ArrowUpLeft className="size-4" aria-hidden="true" />
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
