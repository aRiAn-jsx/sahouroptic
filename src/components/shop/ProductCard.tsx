"use client";

import Image from "next/image";
import Link from "next/link";
import { Eye, Heart } from "lucide-react";
import { type Product } from "@/lib/products";
import {
  formatPriceParts,
  getProductBadge,
  getProductCardPhoto,
  type ProductCardPhoto,
} from "@/lib/productCard";
import { useHydrated, useShop } from "@/lib/store";
import { ProductThumb } from "./ProductThumb";
import styles from "./product-card.module.css";

export function ProductCard({
  product,
  photo,
  onPreview,
  previewActive = false,
  showWishlist = true,
}: {
  product: Product;
  photo?: ProductCardPhoto;
  onAdd?: () => void;
  onPreview?: () => void;
  previewActive?: boolean;
  showWishlist?: boolean;
  optical?: boolean;
}) {
  const href = `/shop/${product.slug}`;
  const resolvedPhoto = photo ?? getProductCardPhoto(product.slug);
  const badge = getProductBadge(product);
  const { amount, currency } = formatPriceParts(product.price);
  const hasOldPrice = Boolean(product.oldPrice && product.oldPrice > product.price);
  const fit = resolvedPhoto?.fit ?? "cover";
  const mediaClass =
    fit === "contain"
      ? `${styles.media} ${styles.mediaContain}`
      : fit === "studio"
        ? `${styles.media} ${styles.mediaStudio}`
        : styles.media;

  return (
    <article className={styles.card} dir="rtl">
      <Link
        href={href}
        className={styles.mediaLink}
        aria-label={`مشاهدهٔ ${product.name}`}
        tabIndex={-1}
      >
        <div className={mediaClass}>
          {resolvedPhoto ? (
            <Image
              src={resolvedPhoto.src}
              alt={product.name}
              fill
              unoptimized={resolvedPhoto.src.endsWith(".png")}
              style={resolvedPhoto.objectPosition ? { objectPosition: resolvedPhoto.objectPosition } : undefined}
              sizes={resolvedPhoto.sizes ?? "(max-width: 680px) 46vw, (max-width: 1120px) 32vw, 340px"}
            />
          ) : (
            <div className={styles.illustration} aria-hidden="true">
              <ProductThumb product={product} />
            </div>
          )}
        </div>
      </Link>

      <span className={`${styles.badge} ${badge.tone === "muted" ? styles.badgeMuted : ""}`}>
        {badge.label}
      </span>

      {(showWishlist || onPreview) && (
        <div className={styles.topActions}>
          {showWishlist && <WishlistButton product={product} />}
          {onPreview && (
            <button
              type="button"
              className={styles.iconBtn}
              aria-pressed={previewActive}
              aria-label={`نمایش ${product.name} در ویترین`}
              title="نمایش در ویترین"
              onClick={onPreview}
            >
              <Eye size={14} strokeWidth={2} aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      <div className={styles.fadeBlur} aria-hidden="true" />
      <div className={styles.fadeScrim} aria-hidden="true" />

      <div className={styles.infoOverlay}>
        <h3 className={styles.title}>
          <Link href={href}>{product.name}</Link>
        </h3>
        <div className={styles.footer}>
          <Link href={href} className={styles.cta}>
            {product.inStock ? "مشاهده و خرید" : "مشاهده محصول"}
          </Link>
          <div className={styles.priceBlock}>
            {hasOldPrice && product.oldPrice && (
              <>
                <span className="sr-only">قیمت پیش از تخفیف</span>
                <del className={styles.oldPrice}>{product.oldPrice.toLocaleString("fa-IR")}</del>
                <span className="sr-only">قیمت پس از تخفیف</span>
              </>
            )}
            <div className={styles.priceRow}>
              <strong className={styles.priceAmount}>{amount}</strong>
              <span className={styles.priceCurrency}>{currency}</span>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

function WishlistButton({ product }: { product: Product }) {
  const hydrated = useHydrated();
  const wished = useShop((state) => state.wishlist.includes(product.slug));
  const toggleWish = useShop((state) => state.toggleWish);

  return (
    <button
      type="button"
      onClick={() => toggleWish(product.slug)}
      aria-label={`علاقه‌مندی: ${product.name}`}
      aria-pressed={hydrated && wished}
      className={`${styles.iconBtn} ${styles.wishBtn}`}
    >
      <Heart size={14} strokeWidth={2} aria-hidden="true" />
    </button>
  );
}
