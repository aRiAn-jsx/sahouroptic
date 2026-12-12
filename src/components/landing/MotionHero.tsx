"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft, ChevronDown, ChevronLeft, ChevronRight, Glasses, Minus, Plus, Star } from "lucide-react";
import { faNum, toman } from "@/lib/format";
import { HeroParticles } from "./HeroParticles";
import { HeroSocialRail } from "./HeroSocialRail";
import { modelNumber, type ShowroomProduct } from "./productsData";
import styles from "./landing.module.css";

export function MotionHero({
  products,
  active,
  onSelect,
  onAdd,
}: {
  products: ShowroomProduct[];
  active: number;
  onSelect: (index: number) => void;
  onAdd: (product: ShowroomProduct, quantity: number) => void;
}) {
  const [slide, setSlide] = useState<{
    current: number;
    prev: number | null;
    dir: 1 | -1;
    tick: number;
  }>({ current: active, prev: null, dir: 1, tick: 0 });

  if (slide.current !== active) {
    const len = products.length;
    const forwardDist = (active - slide.current + len) % len;
    const backwardDist = (slide.current - active + len) % len;
    const dir: 1 | -1 = forwardDist <= backwardDist ? 1 : -1;
    setSlide({
      current: active,
      prev: slide.current,
      dir,
      tick: slide.tick + 1,
    });
  }

  const product = products[active];
  const prevProduct = slide.prev !== null ? products[slide.prev] : null;
  const [order, setOrder] = useState({ slug: product.slug, quantity: 1 });
  const quantity = order.slug === product.slug ? order.quantity : 1;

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
    const nx = (event.clientX - bounds.left) / bounds.width - 0.5;
    const ny = (event.clientY - bounds.top) / bounds.height - 0.5;
    event.currentTarget.style.setProperty("--frame-x", `${nx * 20}px`);
    event.currentTarget.style.setProperty("--frame-y", `${ny * 12}px`);
    event.currentTarget.style.setProperty("--tilt-y", `${nx * 9}deg`);
    event.currentTarget.style.setProperty("--tilt-x", `${-ny * 6}deg`);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    }
  }

  const heroVars = {
    "--slide-accent": product.accent,
    "--slide-dir": String(slide.dir),
  } as CSSProperties;

  return (
    <section
      className={styles.hero}
      id="collection-hero"
      aria-labelledby="landing-title"
      style={heroVars}
      onKeyDown={handleKeyDown}
    >
      <HeroSocialRail />
      <HeroParticles />
      <div className={styles.heroTop}>
        <div className={styles.edition} dir="ltr" aria-label={`مدل ${faNum(active + 1)} از ${faNum(products.length)}`}>
          <b>{String(active + 1).padStart(2, "0")}</b>
          <span><i style={{ width: `${100 * (active + 1) / products.length}%` }} /></span>
          {String(products.length).padStart(2, "0")}
        </div>
        <Link href="/configurator" dir="rtl">
          <Glasses size={20} aria-hidden="true" /> طراحی عینک <ArrowUpLeft size={15} aria-hidden="true" />
        </Link>
      </div>
      <span className={styles.heroPattern} aria-hidden="true">
        <span key={`pat-${slide.tick}`} className={slide.tick > 0 ? styles.patternReact : undefined}>
          <Image
            src="/assets/aistudio/glasess-patern_21154d4b.webp"
            alt=""
            width={1370}
            height={1283}
            priority
            unoptimized
            draggable={false}
          />
        </span>
      </span>

      <div
        className={styles.visual}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          pointerStart.current = { x: event.clientX, y: event.clientY };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={updateParallax}
        onPointerUp={(event) => {
          const start = pointerStart.current;
          pointerStart.current = null;
          if (!start || !event.isPrimary) return;
          const dx = event.clientX - start.x;
          const dy = event.clientY - start.y;
          if (Math.abs(dx) > Math.max(44, Math.abs(dy))) {
            step(dx < 0 ? 1 : -1);
            return;
          }
          if (Math.abs(dx) <= 10 && Math.abs(dy) <= 10) {
            const bounds = event.currentTarget.getBoundingClientRect();
            const ratioX = (event.clientX - bounds.left) / bounds.width;
            step(ratioX < 0.32 ? -1 : 1);
          }
        }}
        onPointerCancel={() => {
          pointerStart.current = null;
        }}
        onPointerLeave={(event) => {
          event.currentTarget.style.removeProperty("--frame-x");
          event.currentTarget.style.removeProperty("--frame-y");
          event.currentTarget.style.removeProperty("--tilt-x");
          event.currentTarget.style.removeProperty("--tilt-y");
        }}
      >
        <span key={`aura-${slide.tick}`} className={styles.heroAura} aria-hidden="true" />
        <div className={styles.displayMask}>
          <h1 id="landing-title" dir="ltr" lang="en" className={styles.heroTitle}>
            <span className="sr-only">Sahour Optic</span>
            <span key={`wm-${slide.tick}`} className={slide.tick > 0 ? styles.wordmarkReact : styles.wordmarkStatic}>
              <Image
                src="/assets/aistudio/typotic_771e9886.webp"
                alt=""
                width={3344}
                height={1881}
                priority
                unoptimized
                draggable={false}
                className={styles.heroWordmark}
              />
            </span>
          </h1>
        </div>
        <div className={styles.frameMotion}>
          <div className={styles.frameLevitate}>
            {prevProduct && (
              <div
                key={`out-${slide.tick}-${prevProduct.slug}`}
                className={`${styles.heroImage} ${styles.heroImageExit} ${prevProduct.heroCover ? styles.heroImageCover : ""}`}
                aria-hidden="true"
              >
                <Image src={prevProduct.image} alt="" fill unoptimized sizes="(max-width: 760px) 100vw, 62vw" draggable={false} />
              </div>
            )}
            <div
              key={`in-${slide.tick}-${product.slug}`}
              className={`${styles.heroImage} ${slide.tick > 0 ? styles.heroImageEnter : styles.heroImageInitial} ${product.heroCover ? styles.heroImageCover : ""}`}
            >
              <Image
                src={product.image}
                alt={product.name}
                fill
                unoptimized
                sizes="(max-width: 760px) 100vw, 62vw"
                loading="eager"
                draggable={false}
              />
              {slide.tick > 0 && <span className={styles.frameGlint} aria-hidden="true" />}
            </div>
          </div>
        </div>
      </div>

      <div className={styles.heroFooterRow}>
        <div className={styles.heroDotsWrap}>
          <button type="button" className={styles.slideArrow} aria-label="مدل قبلی" onClick={()=>step(-1)}><ChevronLeft size={19}/></button>
          <div className={styles.heroSlideDots} role="group" aria-label="انتخاب سریع اسلاید" dir="ltr">
            {products.map((item, index) => (
              <button
                key={item.slug}
                type="button"
                className={index === active ? styles.heroSlideDotActive : undefined}
                aria-label={`نمایش ${item.name}`}
                aria-pressed={index === active}
                data-label={`${modelNumber(index)} · ${item.brand}`}
                onClick={() => onSelect(index)}
              >
                <i aria-hidden="true" />
              </button>
            ))}
          </div>
          <button type="button" className={styles.slideArrow} aria-label="مدل بعدی" onClick={()=>step(1)}><ChevronRight size={19}/></button>
        </div>

        <div className={styles.heroInfo}>
          <div className={styles.heroCopy} aria-live="polite">
            <div className={styles.modelChange} key={`info-${slide.tick}-${product.slug}`}>
              <div className={styles.heroMetaRow}>
                <span className={styles.kicker}>{product.category}</span>
                <span className={styles.heroBrand} lang="en">{product.brand}</span>
                <span className={styles.heroBadge} data-tone={product.badgeTone}>{product.badge}</span>
                <span className={styles.heroRating}>
                  <Star size={11} fill="currentColor" aria-hidden="true" />
                  {faNum(product.rating)}
                </span>
              </div>
              <h2>{product.name}</h2>
              <p className={styles.specs}>
                {product.material} · {product.shape}
                {product.lens && ` · ${product.lens}`} <bdi>{product.size} mm</bdi>
              </p>
              <p className={styles.heroHighlight}>{product.highlight}</p>
              <div className={styles.heroPriceRow}>
                <strong className={styles.heroPrice}>{toman(product.price)}</strong>
                {product.oldPrice && <del className={styles.heroOldPrice}>{toman(product.oldPrice)}</del>}
                <span className={styles.heroGender}>{product.gender}</span>
              </div>
            </div>
            <div className={styles.heroActions}>
              <div className={styles.quantity} role="group" aria-label="تعداد فریم" dir="ltr">
                <button
                  type="button"
                  aria-label="کاهش تعداد"
                  onClick={() => changeQuantity(-1)}
                  disabled={quantity === 1 || !product.inStock}
                >
                  <Minus size={15} />
                </button>
                <output aria-live="polite">{quantity.toLocaleString("fa-IR")}</output>
                <button
                  type="button"
                  aria-label="افزایش تعداد"
                  onClick={() => changeQuantity(1)}
                  disabled={quantity === 99 || !product.inStock}
                >
                  <Plus size={15} />
                </button>
              </div>
              <button
                type="button"
                className={styles.buy}
                disabled={!product.inStock}
                onClick={() => onAdd(product, quantity)}
              >
                <Plus size={18} /> {product.inStock ? "افزودن به سبد خرید" : "ناموجود"}
              </button>
              <details className={styles.quickDetails} key={product.slug}>
                <summary>
                  <span>مشخصات</span>
                  <ChevronDown size={15} className={styles.detailsChevron} aria-hidden="true" />
                </summary>
                <div>
                  <p>{product.description}</p>
                  <Link href={`/shop/${product.slug}`}>
                    صفحهٔ محصول <ArrowUpLeft size={16} />
                  </Link>
                </div>
              </details>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
