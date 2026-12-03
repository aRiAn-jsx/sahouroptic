"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Search, X } from "lucide-react";
import { CATEGORIES, PRODUCTS } from "@/lib/products";
import { toman } from "@/lib/format";
import { ProductThumb } from "../shop/ProductThumb";

export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => input.current?.focus(), 80);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return PRODUCTS.filter((p) => p.bestSeller).slice(0, 5);
    return PRODUCTS.filter((p) =>
      [p.name, p.brand, CATEGORIES[p.category].fa, p.material].join(" ").toLowerCase().includes(s),
    ).slice(0, 8);
  }, [q]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex items-start justify-center bg-black/60 px-4 pt-24 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: -20, scale: 0.97 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: -10, scale: 0.98 }}
            onClick={(e) => e.stopPropagation()}
            className="glass w-full max-w-2xl overflow-hidden rounded-3xl"
          >
            <div className="flex items-center gap-3 border-b border-line px-5">
              <Search className="size-5 text-mute" />
              <input
                ref={input}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="نام، برند یا دسته… (مثلاً ZEISS یا ضد آفتاب)"
                className="h-16 flex-1 bg-transparent text-lg outline-none placeholder:text-mute"
              />
              <button onClick={onClose} aria-label="بستن" className="rounded-full p-2 text-mute hover:text-fg">
                <X className="size-5" />
              </button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto p-3">
              {!q && <p className="px-3 pb-2 pt-1 text-xs text-mute">پرفروش‌ها</p>}
              {results.length === 0 && (
                <p className="p-8 text-center text-mute">چیزی پیدا نشد. یک کلمه‌ی دیگر امتحان کنید.</p>
              )}
              {results.map((p) => (
                <Link
                  key={p.slug}
                  href={`/shop/${p.slug}`}
                  onClick={onClose}
                  className="flex items-center gap-4 rounded-2xl p-3 transition hover:bg-fg/5"
                >
                  <div className="grid h-14 w-20 shrink-0 place-items-center rounded-xl bg-preview p-2">
                    <ProductThumb product={p} className="max-h-10" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{p.name}</p>
                    <p className="text-xs text-mute">{CATEGORIES[p.category].fa} · {p.brand}</p>
                  </div>
                  <span className="text-sm text-mute">{toman(p.price)}</span>
                </Link>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
