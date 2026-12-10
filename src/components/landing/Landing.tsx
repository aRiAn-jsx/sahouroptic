"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { useShop } from "@/lib/store";
import { LandingMerchandising } from "./LandingMerchandising";
import { MotionHero } from "./MotionHero";
import { ProductShowcase } from "./ProductShowcase";
import { TopTenFullScreenSheet } from "./TopTenFullScreenSheet";
import type { ShowroomProduct } from "./productsData";
import styles from "./landing.module.css";

export function Landing({ products }: { products: ShowroomProduct[] }) {
  const [active, setActive] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const add = useShop((state) => state.add);

  function addToCart(product: Pick<ShowroomProduct, "slug" | "name" | "price" | "inStock">, quantity = 1) {
    if (!product.inStock) return;
    dialog.current?.close();
    add({ key: product.slug, slug: product.slug, name: product.name, price: product.price }, quantity);
  }

  function preview(index: number) {
    setActive(index);
    dialog.current?.close();
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("collection-hero")?.scrollIntoView({ behavior: reduceMotion ? "instant" : "smooth" });
  }

  return (
    <div className={styles.landing}>
      <MotionHero products={products} active={active} onSelect={setActive} onOpen={() => dialog.current?.showModal()} onAdd={addToCart} />
      <TopTenFullScreenSheet dialog={dialog} products={products} active={active} onPreview={preview} onAdd={addToCart} />
      <LandingMerchandising products={products} onAdd={addToCart} />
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
          <h2 id="materials-title">از فریم تا عدسی</h2>
          <p>وزن یک فریم تیتانیومی، بافت استات و بازتاب نور روی عدسی، هرکدام روی حس عینک در استفادهٔ روزمره اثر دارند.</p>
          <Link href="/booking">مشاورهٔ انتخاب فریم و عدسی <ArrowUpLeft size={18} /></Link>
        </div>
      </section>
      <section className={styles.quickShop} aria-labelledby="quick-shop-title">
        <div className={styles.sectionHeading}>
          <h2 id="quick-shop-title">خرید فریم‌های منتخب</h2>
          <Link href="/shop">همهٔ عینک‌ها <ArrowUpLeft size={18} /></Link>
        </div>
        <ProductShowcase products={products} active={active} onPreview={preview} onAdd={addToCart} />
      </section>
    </div>
  );
}
