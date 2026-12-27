"use client";

import { useCatalog } from "@/lib/useCatalog";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowUpLeft, ChevronLeft, ChevronRight, Grid2X2, Percent } from "lucide-react";
import { ProductCard } from "@/components/shop/ProductCard";
import { getProductCardPhoto } from "@/lib/productCard";
import { isAvailableOffer, type AvailableOffer } from "@/lib/products";
import { faNum } from "@/lib/format";
import {
  TWELVE_HOURS_SECONDS,
  computeOfferDiscountPercent,
  computeTwelveHourCycleCountdown,
  formatCountdownParts,
} from "@/lib/mobileExperience";
import type { ShowroomProduct } from "./productsData";
import styles from "./merchandising.module.css";

const OFFER_TIMER_STORAGE_KEY = "sahour_offer_timer_end_v1";

function readStoredDeadline(): number | null {
  try {
    const raw = window.localStorage.getItem(OFFER_TIMER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  } catch {
    return null;
  }
}

function persistDeadline(endMs: number): void {
  try {
    window.localStorage.setItem(OFFER_TIMER_STORAGE_KEY, String(endMs));
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}

export function LandingMerchandising({
  products,
  onAdd,
}: {
  products: ShowroomProduct[];
  onAdd: (product: AvailableOffer) => void;
}) {
  const PRODUCTS = useCatalog().products;

  const showroomBySlug = new Map(products.map((product) => [product.slug, product]));
  const offers = PRODUCTS.filter(isAvailableOffer)
    .sort((a, b) => Number(showroomBySlug.has(b.slug)) - Number(showroomBySlug.has(a.slug)))
    .slice(0, 6);
  const offerTrack = useRef<HTMLDivElement>(null);
  const deadlineRef = useRef<number | null>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(offers.length > 1);
  const [firstOffer, setFirstOffer] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(TWELVE_HOURS_SECONDS);
  const countdown = formatCountdownParts(remainingSeconds);
  const offerCount = offers.length;
  const orderedOffers = [...offers.slice(firstOffer), ...offers.slice(0, firstOffer)];

  useEffect(() => {
    const syncClock = () => {
      const now = Date.now();
      const stored = deadlineRef.current ?? readStoredDeadline();
      const { remainingSeconds: nextRemaining, nextEndMs } = computeTwelveHourCycleCountdown(
        now,
        stored,
      );
      if (deadlineRef.current !== nextEndMs) {
        deadlineRef.current = nextEndMs;
        persistDeadline(nextEndMs);
      }
      setRemainingSeconds((prev) => (prev === nextRemaining ? prev : nextRemaining));
    };

    syncClock();
    const timer = window.setInterval(syncClock, 250);
    return () => window.clearInterval(timer);
  }, []);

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

  if (!offerCount) return null;

  return (
    <div className={styles.merchandising}>
      {/* Mobile 3-Up Compact Special Offers Band (< 768px) */}
      <section
        className={styles.mobileOffersBand}
        aria-labelledby="mobile-offers-title"
        dir="rtl"
      >
        <div className={styles.mobileOffersHeader}>
          <div className={styles.mobileOffersTitleGroup}>
            <span className={styles.mobileOffersIcon} aria-hidden="true">
              <Percent size={14} strokeWidth={2.5} />
            </span>
            <h2 id="mobile-offers-title" className={styles.mobileOffersHeading}>
              تخفیف‌های ویژه
            </h2>
            <div className={styles.mobileCountdown} aria-label="زمان باقی‌مانده پیشنهاد امروز" dir="ltr">
              <span>{countdown.hours}</span>
              <i aria-hidden="true">:</i>
              <span>{countdown.minutes}</span>
              <i aria-hidden="true">:</i>
              <span>{countdown.seconds}</span>
            </div>
          </div>

          <Link href="/shop?sale=1" className={styles.mobileOffersAll}>
            <span>همه</span>
            <ChevronLeft size={15} strokeWidth={2.4} aria-hidden="true" />
          </Link>
        </div>

        <div className={styles.mobileOffersRail} role="list" aria-label="محصولات دارای تخفیف ویژه">
          {offers.map((offer, index) => {
            const photo = getProductCardPhoto(offer.slug);
            const discountPct = computeOfferDiscountPercent(offer.price, offer.oldPrice);
            return (
              <Link
                key={offer.slug}
                href={`/shop/${offer.slug}`}
                role="listitem"
                className={`${styles.mobileOfferCard} ${index === 0 ? styles.mobileOfferCardFirst : ""}`}
              >
                <div className={styles.mobileOfferMedia}>
                  {photo && (
                    <Image
                      src={photo.src}
                      alt={offer.name}
                      fill
                      sizes="130px"
                      className={styles.mobileOfferImg}
                    />
                  )}
                </div>

                <h3 className={styles.mobileOfferName}>{offer.name}</h3>

                <div className={styles.mobileOfferPricing}>
                  <div className={styles.mobileOfferDiscountRow}>
                    {discountPct !== null && (
                      <span className={styles.mobileOfferPct}>{faNum(discountPct)}٪</span>
                    )}
                    <del className={styles.mobileOfferOldPrice}>
                      {offer.oldPrice.toLocaleString("fa-IR")}
                    </del>
                  </div>
                  <div className={styles.mobileOfferPriceRow}>
                    <strong className={styles.mobileOfferPrice}>
                      {offer.price.toLocaleString("fa-IR")}
                    </strong>
                    <span className={styles.mobileOfferCurrency}>تومان</span>
                  </div>
                </div>
              </Link>
            );
          })}

          <Link href="/shop?sale=1" className={`${styles.mobileOfferCard} ${styles.mobileOfferMoreCard}`}>
            <span className={styles.mobileOfferMoreCircle} aria-hidden="true">
              <ArrowLeft size={18} strokeWidth={2.2} />
            </span>
            <span className={styles.mobileOfferMoreText}>مشاهده همه</span>
          </Link>
        </div>
      </section>

      {/* Desktop / Tablet Special Offers Showcase (>= 768px) */}
      <section className={styles.offers} aria-labelledby="offers-title" dir="rtl">
        <div className={styles.offerPromo}>
          <span className={styles.desktopOffersIcon} aria-hidden="true">
            <Percent size={22} strokeWidth={2.4} />
          </span>
          <h2 id="offers-title" className={styles.desktopOffersHeading}>
            تخفیف‌های ویژه
          </h2>
          <p className={styles.desktopOffersSub}>پیشنهادهای منتخب امروز ساهور</p>
          <div className={styles.desktopCountdown} aria-label="زمان باقی‌مانده پیشنهاد امروز" dir="ltr">
            <span>{countdown.hours}</span>
            <i aria-hidden="true">:</i>
            <span>{countdown.minutes}</span>
            <i aria-hidden="true">:</i>
            <span>{countdown.seconds}</span>
          </div>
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
    </div>
  );
}
