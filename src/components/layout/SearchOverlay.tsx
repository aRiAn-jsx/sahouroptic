"use client";
import {useCatalog} from "@/lib/useCatalog";


import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpLeft, Search, X } from "lucide-react";
import { CATEGORIES,  type CategoryId } from "@/lib/products";
import { getProductCardPhoto } from "@/lib/productCard";
import { normalizeSearch } from "@/lib/shopFilters";
import { toman } from "@/lib/format";
import { ProductThumb } from "../shop/ProductThumb";

const QUICK_CATEGORIES: CategoryId[] = ["optical", "sunglasses", "night", "blue-control", "kids", "accessories"];

export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const PRODUCTS=useCatalog().products;

  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => input.current?.focus(), 80);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const results = useMemo(() => {
    const terms = normalizeSearch(q).split(" ").filter(Boolean);
    if (terms.length === 0) return PRODUCTS.filter((p) => p.bestSeller).slice(0, 6);
    return PRODUCTS.filter((p) =>
      terms.every((term) =>
        normalizeSearch(`${p.name} ${p.brand} ${CATEGORIES[p.category].fa} ${p.material}`).includes(term),
      ),
    ).slice(0, 8);
  }, [q, PRODUCTS]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[72] flex items-start justify-center bg-[#1f2b23]/35 px-4 pt-[10vh] backdrop-blur-[4px]"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="جستجو در محصولات عینک ساهور"
            initial={{ y: -16, scale: 0.98, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: -10, scale: 0.98, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl overflow-hidden rounded-[26px] border border-[#2d382e]/14 bg-[#faf9f6] text-[#1b1b19] shadow-[0_28px_70px_-16px_rgba(27,36,29,0.28)]"
          >
            <div className="flex items-center gap-3 border-b border-[#2d382e]/10 bg-white px-5 py-3">
              <Search className="size-5 shrink-0 text-[#2f563e]" aria-hidden="true" />
              <input
                ref={input}
                type="text"
                inputMode="search"
                enterKeyHint="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="جستجوی مدل، برند یا جنس فریم… (مثلاً Ray-Ban، تیتانیوم، آفتابی)"
                className="h-11 flex-1 bg-transparent text-base font-medium text-[#1b1b19] outline-none placeholder:text-[#7c8178]"
              />
              {q && (
                <button
                  type="button"
                  onClick={() => {
                    setQ("");
                    input.current?.focus();
                  }}
                  className="cursor-pointer rounded-full px-2.5 py-1 text-xs font-semibold text-[#5d6359] transition hover:bg-[#eaf2ec] hover:text-[#2f563e]"
                >
                  پاک کردن
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="بستن جستجو"
                className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border border-[#2d382e]/12 bg-[#faf9f6] text-[#485249] transition hover:border-[#2f563e]/35 hover:bg-[#eaf2ec] hover:text-[#2f563e]"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-b border-[#2d382e]/10 bg-[#f2f0eb]/70 px-5 py-3">
              <span className="text-xs font-bold text-[#5e655b]">دسته‌بندی سریع:</span>
              {QUICK_CATEGORIES.map((id) => (
                <Link
                  key={id}
                  href={`/shop?cat=${id}`}
                  onClick={onClose}
                  className="rounded-full border border-[#2d382e]/12 bg-white px-3 py-1 text-xs font-bold text-[#313b33] transition hover:border-[#2f563e]/40 hover:bg-[#e8f2eb] hover:text-[#2f563e]"
                >
                  {CATEGORIES[id].fa}
                </Link>
              ))}
            </div>

            <div className="max-h-[56vh] overflow-y-auto p-3.5">
              <div className="mb-2 flex items-center justify-between px-2">
                <p className="text-xs font-bold text-[#5d6359]">
                  {q.trim() ? `نتایج جستجو (${results.length.toLocaleString("fa-IR")})` : "منتخب و پرفروش‌ها"}
                </p>
                <Link
                  href="/shop"
                  onClick={onClose}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#2f563e] hover:underline"
                >
                  همهٔ محصولات
                  <ArrowUpLeft className="size-3.5" aria-hidden="true" />
                </Link>
              </div>

              {results.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#2d382e]/16 bg-white/70 px-6 py-10 text-center">
                  <p className="text-sm font-bold text-[#2b302a]">مدلی با این عبارت پیدا نشد.</p>
                  <p className="mt-1 text-xs text-[#646a60]">نام برند (مثل Ray-Ban یا Lindberg) یا نوع فریم را امتحان کنید.</p>
                </div>
              ) : (
                <ul className="space-y-1.5">
                  {results.map((p) => {
                    const photo = getProductCardPhoto(p.slug);
                    return (
                      <li key={p.slug}>
                        <Link
                          href={`/shop/${p.slug}`}
                          onClick={onClose}
                          className="group flex items-center gap-3.5 rounded-2xl border border-transparent bg-white/80 p-2.5 transition hover:border-[#2f563e]/22 hover:bg-[#eef5f0]"
                        >
                          <div className="relative grid h-14 w-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#f2f0eb]">
                            {photo ? (
                              <Image src={photo.src} alt={p.name} fill sizes="64px" className="object-cover" />
                            ) : (
                              <ProductThumb product={p} className="max-h-10" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold text-[#1b1b19] group-hover:text-[#2f563e]">
                              {p.name}
                            </p>
                            <p className="mt-0.5 text-xs text-[#62685e]">
                              {CATEGORIES[p.category].fa} · <span lang="en">{p.brand}</span> · {p.material}
                            </p>
                          </div>
                          <div className="shrink-0 text-left tabular-nums">
                            {p.oldPrice && p.oldPrice > p.price && (
                              <del className="block text-[11px] text-[#8d9189]">{toman(p.oldPrice)}</del>
                            )}
                            <span className="text-sm font-extrabold text-[#1b1b19]">{toman(p.price)}</span>
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
