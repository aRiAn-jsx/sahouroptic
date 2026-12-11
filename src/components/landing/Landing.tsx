"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { useShop } from "@/lib/store";
import { StoreMap } from "@/components/ui/StoreMap";
import { LandingMerchandising } from "./LandingMerchandising";
import { MotionHero } from "./MotionHero";
import { ProductShowcase } from "./ProductShowcase";
import type { ShowroomProduct } from "./productsData";
import styles from "./landing.module.css";

const RETAIL_PILLARS = [
  {
    title: "ویزیت رایگان بینایی‌سنجی",
    desc: "معاینهٔ دقیق زیر نظر سرکار خانم فخیمی",
  },
  {
    title: "ضمانت اصالت و عدسی",
    desc: "تضمین اصالت فریم و نصب تخصصی عدسی",
  },
  {
    title: "تنظیم رایگان و ارسال سراسری",
    desc: "تنظیم حضوری روی صورت و ارسال به سراسر ایران",
  },
];

export function Landing({ products }: { products: ShowroomProduct[] }) {
  const [active, setActive] = useState(0);
  const add = useShop((state) => state.add);

  function addToCart(product: Pick<ShowroomProduct, "slug" | "name" | "price" | "inStock">, quantity = 1) {
    if (!product.inStock) return;
    add({ key: product.slug, slug: product.slug, name: product.name, price: product.price }, quantity);
  }

  function preview(index: number) {
    setActive(index);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("collection-hero")?.scrollIntoView({ behavior: reduceMotion ? "instant" : "smooth" });
  }

  return (
    <div className={styles.landing}>
      <MotionHero products={products} active={active} onSelect={setActive} onAdd={addToCart} />

      <LandingMerchandising products={products} onAdd={addToCart} />

      <section className={styles.quickShop} aria-labelledby="quick-shop-title">
        <div className={styles.sectionHeading}>
          <h2 id="quick-shop-title">خرید فریم‌های منتخب</h2>
          <Link href="/shop">
            همهٔ عینک‌ها <ArrowUpLeft size={18} aria-hidden="true" />
          </Link>
        </div>
        <ProductShowcase products={products} active={active} onPreview={preview} onAdd={addToCart} />
      </section>

      <section id="lookbook" className={styles.lookbook} aria-labelledby="materials-title">
        <div className={styles.lookImage}>
          <Image
            src="/images/studio/lookbook-editorial.jpg"
            fill
            sizes="(max-width: 760px) 100vw, 55vw"
            alt="فریم عینک دست‌ساز و عدسی‌های شفاف کریستالی روی میز سنگ تراورتن در نور طبیعی آفتاب"
          />
        </div>
        <div className={styles.lookCopy}>
          <p className={styles.lookKicker}>بینایی‌سنجی و مشاورهٔ تخصصی ساهور</p>
          <h2 id="materials-title">از معاینهٔ دقیق تا انتخاب فریم</h2>
          <p>
            وزن یک فریم تیتانیومی، بافت استات و پوشش عدسی، هرکدام روی راحتی چشم شما در طول روز اثر می‌گذارد. در گالری
            ساهور مشهد، از معاینه تا تنظیم نهایی فریم کنارتان هستیم.
          </p>
          <ul className={styles.trustList}>
            {RETAIL_PILLARS.map((pillar) => (
              <li key={pillar.title} className={styles.trustItem}>
                <strong>{pillar.title}</strong>
                <span>{pillar.desc}</span>
              </li>
            ))}
          </ul>
          <div className={styles.lookActions}>
            <Link href="/booking" className={styles.lookPrimary}>
              رزرو نوبت معاینه <ArrowUpLeft size={17} aria-hidden="true" />
            </Link>
            <Link href="/configurator" className={styles.lookSecondary}>
              طراحی سه‌بعدی فریم
            </Link>
          </div>
        </div>
      </section>

      <section className={styles.mapSection} aria-label="موقعیت گالری عینک ساهور روی نقشه">
        <StoreMap />
      </section>
    </div>
  );
}
