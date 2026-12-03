"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { BANNERS, BOOKING, type Banner } from "@/lib/content";
import { toman } from "@/lib/format";
import { PRODUCTS } from "@/lib/products";
import { ProductThumb } from "../shop/ProductThumb";
import type { GlassesConfig } from "@/lib/options";

const ViewerScene = dynamic(() => import("../three/ViewerScene"), {
  ssr: false,
  loading: () => <div className="size-full animate-pulse rounded-[2rem] bg-panel-2" />,
});

const HERO_GLASSES: GlassesConfig = {
  shape: "panto",
  finish: "tortoise",
  frameColor: "#8a5a2a",
  templeColor: "#8a5a2a",
  lens: "gradient",
};

const INTERVAL = 7000;

export function HeroSlider() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touch = useRef<number | null>(null);
  const go = useCallback((d: number) => setIndex((i) => (i + d + BANNERS.length) % BANNERS.length), []);

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => go(1), INTERVAL);
    return () => clearTimeout(t);
  }, [index, paused, go]);

  const banner = BANNERS[index];

  return (
    <section
      className="relative overflow-hidden px-3 pt-24 sm:px-5"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        // RTL: swiping left moves to the next slide
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        touch.current = null;
      }}
      aria-roledescription="carousel"
      aria-label="بنرهای اصلی"
    >
      <div className="relative mx-auto min-h-[640px] max-w-7xl overflow-hidden rounded-[2.5rem] bg-gradient-to-bl from-sage/45 via-canvas-2 to-canvas lg:min-h-[600px]">
        <div aria-hidden className="pointer-events-none absolute -left-24 -top-24 size-96 rounded-full bg-olive/15 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 right-1/3 size-96 rounded-full bg-sage/40 blur-3xl" />

        <AnimatePresence mode="wait">
          <motion.div
            key={banner.id}
            className="relative grid min-h-[640px] items-center gap-6 p-7 pb-24 sm:p-12 lg:min-h-[600px] lg:grid-cols-[1.05fr_1fr]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} از ${BANNERS.length}`}
          >
            <SlideCopy banner={banner} />
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
              className="relative h-72 sm:h-96 lg:h-[480px]"
            >
              <SlideVisual visual={banner.visual} />
            </motion.div>
          </motion.div>
        </AnimatePresence>

        {/* controls */}
        <div className="absolute bottom-6 right-7 flex items-center gap-3 sm:right-12">
          {BANNERS.map((b, i) => (
            <button
              key={b.id}
              onClick={() => setIndex(i)}
              aria-label={`بنر ${i + 1}`}
              aria-current={i === index}
              className="relative h-1.5 w-10 overflow-hidden rounded-full bg-fg/10"
            >
              {i === index && (
                <motion.span
                  key={`${b.id}-${paused}`}
                  className="absolute inset-y-0 right-0 bg-olive"
                  initial={{ width: paused ? "100%" : "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: paused ? 0 : INTERVAL / 1000, ease: "linear" }}
                />
              )}
            </button>
          ))}
        </div>
        <div className="absolute bottom-4 left-7 flex gap-2 sm:left-12">
          <button onClick={() => go(-1)} aria-label="بنر قبلی" className="grid size-11 place-items-center rounded-full border border-line bg-canvas/70 backdrop-blur transition hover:bg-canvas">
            <ChevronRight className="size-5" />
          </button>
          <button onClick={() => go(1)} aria-label="بنر بعدی" className="grid size-11 place-items-center rounded-full border border-line bg-canvas/70 backdrop-blur transition hover:bg-canvas">
            <ChevronLeft className="size-5" />
          </button>
        </div>
      </div>
    </section>
  );
}

function SlideCopy({ banner }: { banner: Banner }) {
  return (
    <div className="relative z-10 max-w-xl">
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-5 inline-flex items-center gap-2 rounded-full border border-olive/25 bg-canvas/70 px-4 py-1.5 text-sm font-bold text-iris"
      >
        <span className="size-1.5 rounded-full bg-olive" />
        {banner.kicker}
      </motion.p>
      <motion.h1
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="text-4xl font-black leading-[1.2] sm:text-5xl xl:text-6xl"
      >
        {banner.title}
        <br />
        <span className="prism-text">{banner.accent}</span>
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12 }}
        className="mt-6 max-w-md leading-8 text-mute"
      >
        {banner.text}
      </motion.p>
      {banner.visual === "eye" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.18 }} className="mt-6 flex flex-wrap gap-2 text-sm">
          <span className="rounded-full bg-olive/12 px-3.5 py-1.5 font-bold text-iris">ویزیت: رایگان</span>
          <span className="rounded-full bg-fg/5 px-3.5 py-1.5">هزینه‌ی رزرو: {toman(BOOKING.fee)}</span>
        </motion.div>
      )}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.22 }}
        className="mt-8 flex flex-wrap gap-3"
      >
        <Link href={banner.cta.href} className="group prism-bg flex items-center gap-2 rounded-full px-7 py-3.5 font-black shadow-lg shadow-olive/25 transition hover:scale-[1.03]">
          {banner.cta.label}
          <ArrowUpLeft className="size-4 transition group-hover:-translate-x-0.5" />
        </Link>
        {banner.cta2 && (
          <Link href={banner.cta2.href} className="rounded-full border border-line bg-canvas/70 px-7 py-3.5 font-bold backdrop-blur transition hover:bg-canvas">
            {banner.cta2.label}
          </Link>
        )}
      </motion.div>
    </div>
  );
}

function SlideVisual({ visual }: { visual: Banner["visual"] }) {
  if (visual === "glasses3d") {
    return (
      <div className="size-full overflow-hidden rounded-[2rem] border border-line">
        <ViewerScene config={HERO_GLASSES} background="#f1f3ea" />
        <span className="font-latin absolute bottom-4 right-5 text-[10px] text-mute">DRAG TO ROTATE</span>
      </div>
    );
  }
  if (visual === "sunscreen") {
    const items = PRODUCTS.filter((p) => p.category === "skincare").slice(0, 3);
    return (
      <div className="relative size-full">
        <div className="absolute inset-[10%] rounded-full bg-gradient-to-br from-sage/70 to-olive/20" />
        {items.map((p, i) => (
          <motion.div
            key={p.slug}
            className="absolute w-[46%]"
            style={{ right: `${8 + i * 22}%`, top: `${14 + (i % 2) * 34}%` }}
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 5 + i, repeat: Infinity, ease: "easeInOut" }}
          >
            <ProductThumb product={p} />
          </motion.div>
        ))}
      </div>
    );
  }
  return <EyeVisual />;
}

/** layered iris in the brand palette */
function EyeVisual() {
  const ticks = Array.from({ length: 72 });
  return (
    <div className="relative mx-auto aspect-square h-full max-w-full">
      <svg viewBox="0 0 400 400" className="size-full">
        <defs>
          <radialGradient id="hero-iris" cx="50%" cy="50%" r="50%">
            <stop offset="0.24" stopColor="#2a2f1f" />
            <stop offset="0.32" stopColor="#55622f" />
            <stop offset="0.6" stopColor="#859163" />
            <stop offset="0.85" stopColor="#b8c290" />
            <stop offset="1" stopColor="#b8c290" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="200" cy="200" r="190" fill="none" stroke="#859163" strokeOpacity="0.25" strokeDasharray="2 8" />
        <circle cx="200" cy="200" r="160" fill="url(#hero-iris)" />
        <g className="origin-center animate-spin-slow">
          {ticks.map((_, i) => {
            const a = (i / ticks.length) * Math.PI * 2;
            const r1 = 64 + (i % 3) * 6;
            const r2 = 148 - (i % 4) * 12;
            return (
              <line
                key={i}
                x1={200 + Math.cos(a) * r1}
                y1={200 + Math.sin(a) * r1}
                x2={200 + Math.cos(a) * r2}
                y2={200 + Math.sin(a) * r2}
                stroke="#fdfdfd"
                strokeOpacity={0.12 + (i % 5) * 0.05}
              />
            );
          })}
        </g>
        <circle cx="200" cy="200" r="56" fill="#1d2116" />
        <circle cx="178" cy="176" r="16" fill="#fdfdfd" opacity="0.9" />
        <circle cx="222" cy="226" r="6" fill="#fdfdfd" opacity="0.5" />
      </svg>
      <div className="glass absolute bottom-[8%] right-0 rounded-2xl px-5 py-3 shadow-lg shadow-olive/10">
        <p className="text-2xl font-black text-iris">رایگان</p>
        <p className="text-xs text-mute">ویزیت سرکار خانم فخیمی</p>
      </div>
      <div className="glass absolute left-0 top-[10%] rounded-2xl px-5 py-3 shadow-lg shadow-olive/10">
        <p className="text-sm font-black">جابجایی نوبت</p>
        <p className="text-xs text-mute">تا همان روز، آنلاین</p>
      </div>
    </div>
  );
}
