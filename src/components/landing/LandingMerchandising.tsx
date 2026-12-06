import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpLeft, ChevronLeft, ChevronRight, Glasses, MoonStar, MoreHorizontal, Sun } from "lucide-react";
import { faNum, toman } from "@/lib/format";
import { CATEGORIES, PRODUCTS, isAvailableOffer, type AvailableOffer } from "@/lib/products";
import type { ShowroomProduct } from "./productsData";
import styles from "./merchandising.module.css";

const categories = [
  { id: "optical", icon: Glasses },
  { id: "sunglasses", icon: Sun },
  { id: "night", icon: MoonStar },
] as const;

// Temporary art direction for the homepage offer cards.
const offerPlaceholder = "/assets/aistudio/Elegant_silver-gunmetal_round_eyeglasses-1_96096adb.png";

function OfferCard({ product, showroom, onAdd }: {
  product: AvailableOffer;
  showroom?: ShowroomProduct;
  onAdd: (product: AvailableOffer) => void;
}) {
  const discount = Math.floor((1 - product.price / product.oldPrice) * 100);
  const href = `/shop/${product.slug}`;

  return (
    <article className={styles.offerCard}>
      <Link href={href} className={styles.offerPhoto} aria-label={`مشاهدهٔ ${product.name}`}>
        <div className={styles.offerArtwork}>
          <Image
            src={offerPlaceholder}
            alt=""
            fill
            sizes="(max-width: 599px) max(148px, 42vw), (max-width: 959px) 29vw, 22vw"
          />
        </div>
        <span className={styles.discount}>{faNum(discount)}٪ تخفیف</span>
      </Link>
      <div className={styles.offerBody}>
        <h3><Link href={href}>{product.name}</Link></h3>
        <p className={styles.offerSub}>{product.material} · <bdi>{showroom?.lens ?? product.size}</bdi></p>
        <div className={styles.offerPurchase}>
          <div className={styles.offerPrices}>
            <span className="sr-only">قیمت پیش از تخفیف</span>
            <del>{toman(product.oldPrice)}</del>
            <span className="sr-only">قیمت پس از تخفیف</span>
            <strong>{toman(product.price)}</strong>
          </div>
          {/* From Uiverse.io by JaydipPrajapati1910 - https://uiverse.io/JaydipPrajapati1910/quick-stingray-2
              MIT License, Copyright (c) JaydipPrajapati1910 (Jaydip Prajapati) */}
          <button
            type="button"
            data-tooltip={toman(product.price)}
            className={styles.offerBuy}
            aria-label={`افزودن به سبد خرید، ${product.name}`}
            onClick={() => onAdd(product)}
          >
            <span className={styles.offerBuyContent}>
              <span className={styles.offerBuyLabel}>افزودن به سبد</span>
              <span className={styles.offerBuyIcon} aria-hidden="true">
                <svg viewBox="0 0 16 16" fill="currentColor" height="16" width="16" xmlns="http://www.w3.org/2000/svg">
                  <path d="M0 2.5A.5.5 0 0 1 .5 2H2a.5.5 0 0 1 .485.379L2.89 4H14.5a.5.5 0 0 1 .485.621l-1.5 6A.5.5 0 0 1 13 11H4a.5.5 0 0 1-.485-.379L1.61 3H.5a.5.5 0 0 1-.5-.5zM3.14 5l1.25 5h8.22l1.25-5H3.14zM5 13a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm-2 1a2 2 0 1 1 4 0 2 2 0 0 1-4 0zm9-1a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm-2 1a2 2 0 1 1 4 0 2 2 0 0 1-4 0z" />
                </svg>
              </span>
            </span>
          </button>
        </div>
      </div>
    </article>
  );
}

export function LandingMerchandising({ products, onAdd }: {
  products: ShowroomProduct[];
  onAdd: (product: AvailableOffer) => void;
}) {
  const showroomBySlug = new Map(products.map((product) => [product.slug, product]));
  const offers = PRODUCTS.filter(isAvailableOffer)
    .sort((a, b) => Number(showroomBySlug.has(b.slug)) - Number(showroomBySlug.has(a.slug)))
    .slice(0, 5);
  const offerTrack = useRef<HTMLDivElement>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(offers.length > 1);
  const offerCount = offers.length;

  useEffect(() => {
    const track = offerTrack.current;
    if (!track) return;

    const syncScrollBounds = () => {
      const offset = -track.scrollLeft;
      const maxOffset = track.scrollWidth - track.clientWidth;
      setCanGoBack(offset > 1);
      setCanGoForward(offset < maxOffset - 1);
    };

    const resize = new ResizeObserver(syncScrollBounds);
    resize.observe(track);
    track.addEventListener("scroll", syncScrollBounds, { passive: true });
    return () => {
      resize.disconnect();
      track.removeEventListener("scroll", syncScrollBounds);
    };
  }, [offerCount]);

  function slideOffers(direction: "previous" | "next") {
    const track = offerTrack.current;
    const card = track?.firstElementChild;
    if (!track || !card) return;

    const step = card.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap);
    track.scrollBy({ left: direction === "next" ? -step : step });
  }

  return (
    <div className={styles.merchandising}>
      <section className={styles.categories} aria-labelledby="category-title">
        <div className={styles.categoriesHead}>
          <h2 id="category-title">دسته‌بندی محصولات</h2>
          <p>انتخاب سریع بر اساس نیاز روزمره</p>
        </div>
        <ul className={styles.categoryList}>
          {categories.map(({ id, icon: Icon }) => (
            <li key={id}>
              <Link href={`/shop?cat=${id}`} className={styles.categoryCircleItem} data-category={id}>
                <span className={styles.categoryCircle} aria-hidden="true">
                  <Icon size={24} strokeWidth={1.65} />
                </span>
                <span className={styles.categoryTitle}>{CATEGORIES[id].fa}</span>
              </Link>
            </li>
          ))}
          <li>
            <Link href="/shop" className={styles.categoryCircleItem} data-category="more" aria-label="مشاهده دسته‌بندی‌های بیشتر">
              <span className={`${styles.categoryCircle} ${styles.categoryCircleMore}`} aria-hidden="true">
                <MoreHorizontal size={24} strokeWidth={1.9} />
              </span>
              <span className={styles.categoryTitle}>بیشتر</span>
            </Link>
          </li>
        </ul>
      </section>
      {offers.length > 0 && (
        <section className={styles.offers} aria-labelledby="offers-title">
          <h2 id="offers-title" className="sr-only">تخفیف‌های ویژه</h2>
          <div className={styles.offerHeader}>
            <Image
              className={styles.offerBanner}
              src="/images/landing/special-offers.webp"
              alt=""
              width={960}
              height={480}
              sizes="(max-width: 380px) 45vw, (max-width: 900px) 218px, (max-width: 1400px) 24vw, 336px"
            />
            <div className={styles.offerArrows} role="group" aria-label="جابه‌جایی بین کارت‌های تخفیف">
              <button
                type="button"
                aria-label="محصول قبلی"
                aria-controls="offer-cards"
                disabled={!canGoBack}
                onClick={() => slideOffers("previous")}
              >
                <ChevronRight size={20} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="محصول بعدی"
                aria-controls="offer-cards"
                disabled={!canGoForward}
                onClick={() => slideOffers("next")}
              >
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
            </div>
          </div>
          <div ref={offerTrack} id="offer-cards" className={styles.offerGrid} dir="rtl">
            {offers.map((offer) => (
              <OfferCard key={offer.slug} product={offer} showroom={showroomBySlug.get(offer.slug)} onAdd={onAdd} />
            ))}
          </div>
          <Link href="/shop?sale=1" className={styles.more}>
            <span>محصولات بیشتر</span>
            <span className={styles.moreIcon} aria-hidden="true">
              <ArrowUpLeft size={16} />
            </span>
          </Link>
        </section>
      )}
    </div>
  );
}
