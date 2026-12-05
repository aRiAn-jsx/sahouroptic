"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowUpLeft, ChevronLeft, ChevronRight, ShoppingBag, Plus } from "lucide-react";
import { LogoMark } from "@/components/layout/Logo";
import { useShop } from "@/lib/store";
import { toman } from "@/lib/format";
import styles from "./showroom.module.css";

interface Frame {
  slug: string;
  image: string;
  label: string;
  english: string;
  name: string;
  price: number;
  material: string;
  size: string;
  inStock: boolean;
}

export function FrameShowroom({ frames }: { frames: Frame[] }) {
  const [selected, setSelected] = useState(0);
  const swipeStart = useRef<number | null>(null);
  const frame = frames[selected];
  const add = useShop((state) => state.add);
  const setCartOpen = useShop((state) => state.setCartOpen);

  function stepFrame(direction: number) {
    setSelected((index) => (index + direction + frames.length) % frames.length);
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link href="/" aria-label="ساهور — خانه اصلی"><LogoMark className={styles.logo} /></Link>
        <nav aria-label="منوی ویترین">
          <Link href="/home-2" aria-current="page">ویترین</Link>
          <Link href="/shop">فروشگاه</Link>
          <Link href="/booking">رزرو مشاوره</Link>
        </nav>
        <button className={styles.bag} onClick={() => setCartOpen(true)} aria-label="سبد خرید"><ShoppingBag size={19} /></button>
      </header>
      <div className={styles.showcase}>
        <section
          className={styles.stage}
          aria-label="ویترین عینک"
          onTouchStart={(event) => { swipeStart.current = event.touches.length === 1 ? event.touches[0].clientX : null; }}
          onTouchCancel={() => { swipeStart.current = null; }}
          onTouchEnd={(event) => {
            const start = swipeStart.current;
            swipeStart.current = null;
            if (start === null) return;
            const delta = event.changedTouches[0].clientX - start;
            if (Math.abs(delta) > 55) stepFrame(delta < 0 ? 1 : -1);
          }}
        >
          <h1 dir="ltr" className={styles.wordmark}>Sahour Optic</h1>
          <div className={styles.photo} key={frame.slug}>
            <Image unoptimized src={`/images/frames/${frame.image}.webp`} alt={frame.label} fill sizes="(max-width: 650px) 82vw, 58vw" loading="eager" />
          </div>
          <div className={styles.arrows} dir="ltr">
            <button type="button" onClick={() => stepFrame(-1)} aria-label="فریم قبلی"><ChevronLeft size={19} /></button>
            <button type="button" onClick={() => stepFrame(1)} aria-label="فریم بعدی"><ChevronRight size={19} /></button>
          </div>
        </section>
        <div className={styles.rail} role="group" aria-label="انتخاب مدل">
          {frames.map((item, index) => (
            <button key={item.slug} aria-label={item.label} title={item.label} aria-pressed={selected === index} onClick={() => setSelected(index)}>
              <Image unoptimized src={`/images/frames/${item.image}.webp`} alt="" width={78} height={34} />
            </button>
          ))}
        </div>
        <div className={styles.details}>
          <div aria-live="polite" className={styles.model}>
            <p>{frame.label} <span> / </span> {frame.material}</p>
            <h2 dir="ltr">{frame.english}</h2>
            <p className={styles.measure} aria-label={`اندازه فریم به میلی‌متر: ${frame.size}`}>
              <span>اندازهٔ فریم</span><bdi>{frame.size} mm</bdi>
            </p>
            <Link href={`/shop/${frame.slug}`}>مشخصات فریم <ArrowUpLeft size={15} /></Link>
          </div>
          <div className={styles.purchase}>
            <strong dir="rtl">{toman(frame.price)}</strong>
            <button disabled={!frame.inStock} onClick={() => add({ key: frame.slug, slug: frame.slug, name: frame.name, price: frame.price })}>
              {frame.inStock ? "افزودن به سبد خرید" : "ناموجود"} <span className={styles.addIcon}><Plus size={19} /></span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
