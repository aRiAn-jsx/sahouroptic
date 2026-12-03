"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpLeft } from "lucide-react";
import { PRODUCTS } from "@/lib/products";
import { ProductCard } from "../shop/ProductCard";
import { SectionTitle } from "../ui/Reveal";

const TABS = [
  { id: "best", fa: "پرفروش‌ترین‌ها", list: PRODUCTS.filter((p) => p.bestSeller) },
  { id: "new", fa: "جدیدترین‌ها", list: PRODUCTS.filter((p) => p.isNew) },
  { id: "optical", fa: "عینک‌های طبی", list: PRODUCTS.filter((p) => p.category === "optical") },
  { id: "sun", fa: "عینک‌های آفتابی", list: PRODUCTS.filter((p) => p.category === "sunglasses") },
];

export function BestSellers() {
  const [tab, setTab] = useState(TABS[0].id);
  const current = TABS.find((t) => t.id === tab)!;
  return (
    <section className="mx-auto max-w-7xl px-5 py-28">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <SectionTitle kicker="THE SHOP" title={<>محبوب‌های <span className="prism-text">ویترین</span></>} />
        <div className="mb-12 flex flex-wrap gap-1 rounded-full border border-line p-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`relative rounded-full px-4 py-2 text-sm transition ${tab === t.id ? "text-canvas" : "text-mute hover:text-fg"}`}
            >
              {tab === t.id && (
                <motion.span layoutId="bs-tab" className="absolute inset-0 rounded-full bg-fg" transition={{ type: "spring", stiffness: 400, damping: 34 }} />
              )}
              <span className="relative font-bold">{t.fa}</span>
            </button>
          ))}
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.35 }}
          className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {current.list.slice(0, 4).map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </motion.div>
      </AnimatePresence>
      <div className="mt-10 flex justify-center">
        <Link href="/shop" className="group flex items-center gap-2 border-b border-line pb-1 text-sm font-bold">
          مشاهده‌ی همه‌ی محصولات
          <ArrowUpLeft className="size-4 transition group-hover:-translate-x-1" />
        </Link>
      </div>
    </section>
  );
}
