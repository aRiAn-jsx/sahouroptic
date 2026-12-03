"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpLeft, ShoppingBag } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ProductThumb } from "@/components/shop/ProductThumb";
import { faNum, toman } from "@/lib/format";
import { CATEGORIES, type Product } from "@/lib/products";
import { useShop } from "@/lib/store";
import styles from "./Showcase.module.css";

export function ProductGallery({ products }: { products: Product[] }) {
  const [active, setActive] = useState(0);
  const reducedMotion = useReducedMotion();
  const add = useShop((state) => state.add);
  const product = products[active];

  function step(direction: number) {
    setActive((current) => (current + direction + products.length) % products.length);
  }

  return (
    <section id="product-gallery" className={styles.section} aria-labelledby="gallery-title">
      <div className={styles.sectionHeading}>
        <div>
          <p className={styles.eyebrow}>فروشگاه ساهور</p>
          <h2 id="gallery-title">گالری فریم‌ها</h2>
        </div>
        <Link className={styles.secondary} href="/shop">همهٔ محصولات <ArrowUpLeft size={18} /></Link>
      </div>
      <div className={styles.gallery}>
        <ul className={styles.thumbnails} aria-label="انتخاب عینک">
          {products.map((item, index) => (
            <li key={item.slug}>
              <button type="button" aria-label={item.name} aria-pressed={active === index} onClick={() => setActive(index)}>
                <ProductThumb product={item} />
              </button>
            </li>
          ))}
        </ul>
        <div className={styles.productInfo}>
          <p className={styles.eyebrow}>{CATEGORIES[product.category].fa} <span aria-hidden="true">/</span> {product.brand}</p>
          <h3 aria-live="polite">{product.name}</h3>
          <p>{product.description}</p>
          <p className={styles.spec}>{product.material} <span aria-hidden="true">·</span> <bdi>{faNum(product.size)}</bdi></p>
          <strong>{toman(product.price)}</strong>
          <div className={styles.actions}>
            <button type="button" className={styles.primary} disabled={!product.inStock} onClick={() => add({ key: product.slug, slug: product.slug, name: product.name, price: product.price })}>
              {product.inStock ? "افزودن به سبد" : "ناموجود"} <ShoppingBag size={17} />
            </button>
            <Link className={styles.secondary} href={`/shop/${product.slug}`}>جزئیات</Link>
          </div>
        </div>
        <div className={styles.productStage}>
          <span className={styles.productBrand} dir="ltr" aria-hidden="true">{product.brand}</span>
          <AnimatePresence initial={false}>
            <motion.div key={product.slug} className={styles.productArt} initial={reducedMotion ? false : { opacity: 0, scale: 0.88 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? 0 : 0.34 }}>
              <ProductThumb product={product} />
            </motion.div>
          </AnimatePresence>
          <div className={styles.productControls}>
            <button type="button" onClick={() => step(-1)} aria-label="عینک قبلی"><ArrowRight size={18} /></button>
            <span>{faNum(active + 1)} / {faNum(products.length)}</span>
            <button type="button" onClick={() => step(1)} aria-label="عینک بعدی"><ArrowLeft size={18} /></button>
          </div>
        </div>
      </div>
    </section>
  );
}
