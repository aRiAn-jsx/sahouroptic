"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/shop/ProductCard";
import { useCatalog } from "@/lib/useCatalog";
import { faNum } from "@/lib/format";
import { computeCoverflowTransform } from "@/lib/mobileExperience";
import type { ShowroomProduct } from "./productsData";
import styles from "./landing.module.css";

export function ProductShowcase({
  products,
  active,
  onPreview,
  onAdd,
}: {
  products: ShowroomProduct[];
  active: number;
  onPreview: (index: number) => void;
  onAdd: (product: ShowroomProduct) => void;
}) {
  const { products: catalog } = useCatalog();

  const items = useMemo(
    () =>
      products
        .slice(0, 8)
        .map((item, index) => {
          const catalogProduct = catalog.find((p) => p.slug === item.slug);
          return catalogProduct ? { item, catalogProduct, index } : null;
        })
        .filter((entry): entry is NonNullable<typeof entry> => entry !== null),
    [products, catalog],
  );

  const trackRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rafRef = useRef<number | null>(null);
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [distances, setDistances] = useState<number[]>(() => items.map((_, i) => i));

  const measureDeck = useCallback(() => {
    const track = trackRef.current;
    if (!track || items.length === 0) return;

    const trackRect = track.getBoundingClientRect();
    if (trackRect.width === 0) return;
    const trackCenter = trackRect.left + trackRect.width / 2;
    const step = Math.max(180, trackRect.width * 0.64);

    let closestIdx = 0;
    let closestAbs = Number.POSITIVE_INFINITY;
    const nextDistances: number[] = [];

    for (let i = 0; i < items.length; i++) {
      const el = slideRefs.current[i];
      if (!el) {
        nextDistances.push(i - closestIdx);
        continue;
      }
      const rect = el.getBoundingClientRect();
      const center = rect.left + rect.width / 2;
      const dist = (center - trackCenter) / step;
      nextDistances.push(dist);
      const abs = Math.abs(dist);
      if (abs < closestAbs) {
        closestAbs = abs;
        closestIdx = i;
      }
    }

    setDistances(nextDistances);
    setFocusedIndex(closestIdx);
  }, [items.length]);

  useEffect(() => {
    measureDeck();
    const track = trackRef.current;
    if (!track) return;

    const onScroll = () => {
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        measureDeck();
      });
    };

    const resize = new ResizeObserver(measureDeck);
    resize.observe(track);
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      resize.disconnect();
      track.removeEventListener("scroll", onScroll);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, [measureDeck]);

  const scrollToSlide = (targetIndex: number) => {
    const clamped = Math.max(0, Math.min(items.length - 1, targetIndex));
    const track = trackRef.current;
    const slide = slideRefs.current[clamped];
    if (!track || !slide) return;

    const trackRect = track.getBoundingClientRect();
    const slideRect = slide.getBoundingClientRect();
    const delta = slideRect.left + slideRect.width / 2 - (trackRect.left + trackRect.width / 2);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollBy({ left: delta, behavior: reduced ? "instant" : "smooth" });
    setFocusedIndex(clamped);
  };

  const currentEntry = items[focusedIndex] ?? items[0];

  return (
    <>
      {/* Creative Mobile 3D Coverflow Snap Deck (< 768px) */}
      <div className={styles.mobileDeckWrap} dir="rtl">
        <div
          ref={trackRef}
          className={styles.mobileDeckTrack}
          role="region"
          aria-roledescription="اسلایدر"
          aria-label="فریم‌های منتخب ساهور"
        >
          {items.map(({ item, catalogProduct, index }, slideIndex) => {
            const dist = distances[slideIndex] ?? slideIndex - focusedIndex;
            const tf = computeCoverflowTransform(dist);
            const isCenter = slideIndex === focusedIndex;

            return (
              <div
                key={item.slug}
                ref={(el) => {
                  slideRefs.current[slideIndex] = el;
                }}
                className={styles.mobileDeckSlide}
                data-active={isCenter || undefined}
                style={{
                  zIndex: tf.zIndex,
                  opacity: tf.opacity,
                  transform: `perspective(920px) translateY(${tf.translateY}px) scale(${tf.scale}) rotateY(${tf.rotateY}deg)`,
                }}
              >
                <ProductCard
                  product={catalogProduct}
                  showWishlist={false}
                  onPreview={() => onPreview(index)}
                  previewActive={active === index}
                  onAdd={() => onAdd(item)}
                />
              </div>
            );
          })}
        </div>

        {currentEntry && (
          <div className={styles.mobileDeckFooter}>
            <div className={styles.mobileDeckMeta}>
              <span className={styles.mobileDeckCounter}>
                {faNum(focusedIndex + 1)} / {faNum(items.length)}
              </span>
              <span className={styles.mobileDeckBrand} lang="en">
                {currentEntry.item.brand}
              </span>
              <span className={styles.mobileDeckDot} aria-hidden="true">
                ·
              </span>
              <span className={styles.mobileDeckCategory}>{currentEntry.item.category}</span>
            </div>

            <div className={styles.mobileDeckControls}>
              <button
                type="button"
                aria-label="فریم قبلی"
                disabled={focusedIndex <= 0}
                onClick={() => scrollToSlide(focusedIndex - 1)}
                className={styles.mobileDeckArrow}
              >
                <ChevronRight size={17} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="فریم بعدی"
                disabled={focusedIndex >= items.length - 1}
                onClick={() => scrollToSlide(focusedIndex + 1)}
                className={styles.mobileDeckArrow}
              >
                <ChevronLeft size={17} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        <div className={styles.mobileDeckRail} role="tablist" aria-label="انتخاب سریع فریم منتخب">
          {items.map(({ item }, slideIndex) => {
            const isCurrent = slideIndex === focusedIndex;
            return (
              <button
                key={item.slug}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                aria-label={`نمایش ${item.name}`}
                onClick={() => scrollToSlide(slideIndex)}
                className={`${styles.mobileDeckPip} ${isCurrent ? styles.mobileDeckPipActive : ""}`}
              />
            );
          })}
        </div>
      </div>

      {/* Desktop / Tablet 4-Column Grid (>= 768px) */}
      <ul className={styles.productGrid}>
        {items.map(({ item, catalogProduct, index }) => (
          <li key={item.slug} className={styles.productGridItem}>
            <ProductCard
              product={catalogProduct}
              showWishlist={false}
              onPreview={() => onPreview(index)}
              previewActive={active === index}
              onAdd={() => onAdd(item)}
            />
          </li>
        ))}
      </ul>
    </>
  );
}
