import {useCatalog} from "@/lib/useCatalog";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpLeft, ChevronLeft, ChevronRight, Grid2X2 } from "lucide-react";
import { ProductCard } from "@/components/shop/ProductCard";
import { CATEGORIES,  isAvailableOffer, type AvailableOffer } from "@/lib/products";
import type { ShowroomProduct } from "./productsData";
import styles from "./merchandising.module.css";

const categories = [
  { id: "optical", photo: "studio/optical-titanium.jpg" },
  { id: "sunglasses", photo: "studio/sunglasses-sculpted.jpg" },
  { id: "night", photo: "hero/blue-light.webp" },
  { id: "kids", photo: "hero/kids.webp" },
] as const;

export function LandingMerchandising({ products, onAdd }: {
  products: ShowroomProduct[];
  onAdd: (product: AvailableOffer) => void;
}) {
  const PRODUCTS=useCatalog().products;

  const showroomBySlug = new Map(products.map((product) => [product.slug, product]));
  const offers = PRODUCTS.filter(isAvailableOffer)
    .sort((a, b) => Number(showroomBySlug.has(b.slug)) - Number(showroomBySlug.has(a.slug)))
    .slice(0, 5);
  const offerTrack = useRef<HTMLDivElement>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(offers.length > 1);
  const [firstOffer, setFirstOffer] = useState(0);
  const offerCount = offers.length;
  const orderedOffers = [...offers.slice(firstOffer), ...offers.slice(0, firstOffer)];

  useEffect(() => {
    const track = offerTrack.current;
    if (!track) return;

    const syncScrollBounds = () => {
      const offset = -track.scrollLeft;
      const maxOffset = track.scrollWidth - track.clientWidth;
      const allCardsFit = maxOffset <= 1 && offerCount > 1;
      setCanGoBack(allCardsFit || offset > 1);
      setCanGoForward(allCardsFit || offset < maxOffset - 1);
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
    if (!track || !card || offerCount < 2) return;

    const next = direction === "next";
    if (track.scrollWidth - track.clientWidth <= 1) {
      setFirstOffer((current) => (current + (next ? 1 : -1) + offerCount) % offerCount);
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        track.getAnimations().forEach((animation) => animation.cancel());
        track.animate(
          [{ opacity: 0.6, transform: `translateX(${next ? -10 : 10}px)` }, { opacity: 1, transform: "none" }],
          { duration: 240, easing: "ease-out" },
        );
      }
      return;
    }
    const step = card.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap);
    track.scrollBy({ left: next ? -step : step });
  }

  return (
    <div className={styles.merchandising}>
      <section className={styles.categories} aria-labelledby="category-title">
        <div className={styles.categoriesHead}>
          <h2 id="category-title">دسته‌بندی محصولات</h2>
          <Link href="/shop">همهٔ محصولات <ArrowUpLeft size={17} aria-hidden="true" /></Link>
        </div>
        <ul className={styles.categoryList}>
          {categories.map(({ id, photo }) => (
            <li key={id}>
              <Link href={`/shop?cat=${id}`} className={styles.collection}>
                <Image src={`/images/${photo}`} alt="" fill sizes="(max-width:680px) 46vw, 310px" />
                <span>{CATEGORIES[id].fa}</span>
                <ArrowUpLeft size={17} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
      {offers.length > 0 && (
        <section className={styles.offers} aria-labelledby="offers-title" dir="rtl">
          <h2 id="offers-title" className="sr-only">تخفیف‌های ویژه</h2>
          <div className={styles.offerPromo}>
            <Image
              className={styles.offerBanner}
              src="/images/landing/special-offers.webp"
              alt=""
              width={960}
              height={480}
              sizes="(max-width: 599px) 42vw, (max-width: 759px) 29vw, (max-width: 979px) 22vw, (max-width: 1179px) 18vw, 16vw"
            />
            <Link href="/shop?sale=1" className={styles.more}>
              <span>محصولات بیشتر</span>
              <span className={styles.moreIcon} aria-hidden="true">
                <Grid2X2 className={styles.moreIconGrid} size={16} strokeWidth={1.85} />
                <ArrowUpLeft className={styles.moreIconArrow} size={18} strokeWidth={2.2} />
              </span>
            </Link>
          </div>
          <div className={styles.offerLane}>
            <div ref={offerTrack} id="offer-cards" className={styles.offerGrid}>
              {orderedOffers.map((offer) => (
                <ProductCard key={offer.slug} product={offer} showWishlist={false} onAdd={() => onAdd(offer)} />
              ))}
            </div>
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
        </section>
      )}
    </div>
  );
}
