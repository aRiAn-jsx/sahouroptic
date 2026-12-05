"use client";

import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft, ChevronLeft, ChevronRight, Minus, Plus } from "lucide-react";
import { toman } from "@/lib/format";
import { LeftGlassRail } from "./LeftGlassRail";
import { modelNumber, type ShowroomProduct } from "./productsData";
import styles from "./landing.module.css";

export function MotionHero({ products, active, onSelect, onOpen, onAdd }: {
  products: ShowroomProduct[];
  active: number;
  onSelect: (index: number) => void;
  onOpen: () => void;
  onAdd: (product: ShowroomProduct, quantity: number) => void;
}) {
  const product = products[active];
  const [order, setOrder] = useState({ slug: product.slug, quantity: 1 });
  const quantity = order.slug === product.slug ? order.quantity : 1;
  const neighbors = [-1, 1].map((offset) => products[(active + offset + products.length) % products.length]);

  function changeQuantity(delta: number) {
    setOrder({ slug: product.slug, quantity: Math.min(99, Math.max(1, quantity + delta)) });
  }
  const pointerStart = useRef<{ x: number; y: number } | null>(null);

  function step(direction: number) {
    onSelect((active + direction + products.length) % products.length);
  }

  function updateParallax(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--frame-x", `${((event.clientX - bounds.left) / bounds.width - .5) * 22}px`);
    event.currentTarget.style.setProperty("--frame-y", `${((event.clientY - bounds.top) / bounds.height - .5) * 15}px`);
  }

  return (
    <section className={styles.hero} id="collection-hero" aria-labelledby="landing-title" style={{ "--sahour-hero-tone": product.tone } as CSSProperties}>
      <LeftGlassRail products={products} active={active} onSelect={onSelect} onOpen={onOpen} />
      <div
        className={styles.visual}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0 || (event.target instanceof Element && event.target.closest("button"))) return;
          pointerStart.current = { x: event.clientX, y: event.clientY };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={updateParallax}
        onPointerUp={(event) => {
          const start = pointerStart.current;
          pointerStart.current = null;
          if (!start || !event.isPrimary) return;
          const dx = event.clientX - start.x;
          if (Math.abs(dx) > Math.max(48, Math.abs(event.clientY - start.y))) step(dx < 0 ? 1 : -1);
        }}
        onPointerCancel={() => { pointerStart.current = null; }}
        onPointerLeave={(event) => {
          event.currentTarget.style.removeProperty("--frame-x");
          event.currentTarget.style.removeProperty("--frame-y");
        }}
      >
        <div className={styles.displayMask}>
          <h1 id="landing-title" dir="ltr" lang="en">SAHOUR<span> OPTIC</span></h1>
        </div>
        {neighbors.map((neighbor, side) => (
          <button
            key={side}
            type="button"
            className={styles.neighbor}
            data-side={side === 0 ? "previous" : "next"}
            aria-label={`نمایش ${neighbor.name}`}
            onClick={() => step(side === 0 ? -1 : 1)}
          >
            <Image key={neighbor.slug} src={neighbor.image} alt="" fill unoptimized sizes="16vw" draggable={false} />
          </button>
        ))}
        <div className={styles.frameMotion}>
          <div className={styles.heroImage} key={product.slug}>
            <Image src={product.image} alt={product.name} fill unoptimized sizes="(max-width: 760px) 100vw, 68vw" loading="eager" draggable={false} />
          </div>
        </div>
        <div className={styles.counter} dir="ltr" aria-hidden="true"><strong>{modelNumber(active)}</strong><span>/ {products.length}</span></div>
      </div>
      <div className={styles.heroInfo}>
        <div className={styles.heroCopy} aria-live="polite">
          <div className={styles.modelChange} key={product.slug}>
            <p className={styles.kicker}>{product.category}</p>
            <h2>{product.name}</h2>
            <p className={styles.specs}>{product.material} · {product.shape}{product.lens && ` · ${product.lens}`} <bdi>{product.size} mm</bdi></p>
            <strong className={styles.heroPrice}>{toman(product.price)}</strong>
          </div>
          <div className={styles.heroActions}>
            <div className={styles.quantity} role="group" aria-label="تعداد فریم" dir="ltr">
              <button type="button" aria-label="کاهش تعداد" onClick={() => changeQuantity(-1)} disabled={quantity === 1 || !product.inStock}><Minus size={15} /></button>
              <output aria-live="polite">{quantity.toLocaleString("fa-IR")}</output>
              <button type="button" aria-label="افزایش تعداد" onClick={() => changeQuantity(1)} disabled={quantity === 99 || !product.inStock}><Plus size={15} /></button>
            </div>
            <button type="button" className={styles.buy} disabled={!product.inStock} onClick={() => onAdd(product, quantity)}>
              <Plus size={20} /> {product.inStock ? "افزودن به سبد خرید" : "ناموجود"}
            </button>
            <details className={styles.quickDetails} key={product.slug}>
              <summary>مشخصات</summary>
              <div>
                <p>{product.description}</p>
                <Link href={`/shop/${product.slug}`}>صفحهٔ محصول <ArrowUpLeft size={16} /></Link>
              </div>
            </details>
          </div>
        </div>
        <div className={styles.arrows} dir="ltr">
          <button type="button" onClick={() => step(-1)} aria-label="فریم قبلی"><ChevronLeft size={23} /></button>
          <button type="button" onClick={() => step(1)} aria-label="فریم بعدی"><ChevronRight size={23} /></button>
        </div>
      </div>
    </section>
  );
}
