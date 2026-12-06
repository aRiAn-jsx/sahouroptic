"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";
import { LENSES } from "@/lib/options";
import { SKIN_TYPES, type Product } from "@/lib/products";
import { faNum, toman } from "@/lib/format";
import { useHydrated, useShop } from "@/lib/store";
import glass from "@/components/ui/optical-glass.module.css";
import { ProductThumb } from "./ProductThumb";
import styles from "./product-card.module.css";

type ProductPhoto = { src: string; sizes: string; fit?: "cover" | "contain" };

export function ProductCard({ product, photo, onAdd, showWishlist = true, optical = false }: {
  product: Product;
  photo?: ProductPhoto;
  onAdd?: () => void;
  showWishlist?: boolean;
  optical?: boolean;
}) {
  const add = useShop((state) => state.add);
  const href = `/shop/${product.slug}`;
  const previousPrice = product.oldPrice;
  const discount = previousPrice && previousPrice > product.price
    ? Math.floor(((previousPrice - product.price) / previousPrice) * 100)
    : 0;
  const spec = product.look
    ? LENSES[product.look.lens].fa
    : product.skinTypes?.map((type) => SKIN_TYPES[type]).join("، ") ?? product.size;

  function addProduct() {
    if (onAdd) {
      onAdd();
      return;
    }
    const { slug, name, price } = product;
    add({ key: slug, slug, name, price });
  }

  return (
    <article className={optical ? `${styles.offerCard} ${styles.opticalCard} ${glass.glass}` : styles.offerCard}>
      <Link href={href} className={styles.offerPhoto} aria-label={`مشاهدهٔ ${product.name}`}>
        <div className={`${styles.offerArtwork} ${photo?.fit === "contain" ? styles.containPhoto : ""}`}>
          {photo
            ? <Image src={photo.src} alt="" fill sizes={photo.sizes} />
            : <div className={styles.illustration} aria-hidden="true"><ProductThumb product={product} /></div>}
        </div>
        {!product.inStock
          ? <span className={styles.stockBadge}>ناموجود</span>
          : discount > 0 && <span className={styles.discount}>{faNum(discount)}٪ تخفیف</span>}
      </Link>
      {showWishlist && <WishlistButton product={product} />}
      <div className={styles.offerBody}>
        <h3><Link href={href}>{product.name}</Link></h3>
        <p className={styles.offerSub}>{product.material} · <bdi>{spec}</bdi></p>
        <div className={styles.offerPurchase}>
          <div className={styles.offerPrices}>
            {previousPrice && previousPrice > product.price && (
              <>
                <span className="sr-only">قیمت پیش از تخفیف</span>
                <del>{toman(previousPrice)}</del>
                <span className="sr-only">قیمت پس از تخفیف</span>
              </>
            )}
            <strong>{toman(product.price)}</strong>
          </div>
          {/* Adapted from Uiverse.io by JaydipPrajapati1910 (MIT) */}
          <button
            type="button"
            data-tooltip={toman(product.price)}
            className={styles.offerBuy}
            aria-label={product.inStock ? `افزودن به سبد خرید، ${product.name}` : `ناموجود، ${product.name}`}
            disabled={!product.inStock}
            onClick={addProduct}
          >
            <span className={styles.offerBuyContent}>
              <span className={styles.offerBuyLabel}>{product.inStock ? "افزودن به سبد" : "ناموجود"}</span>
              <span className={styles.offerBuyIcon} aria-hidden="true">
                <svg viewBox="0 0 16 16" fill="currentColor">
                  <path d="M0 2.5A.5.5 0 0 1 .5 2H2a.5.5 0 0 1 .485.379L2.89 4H14.5a.5.5 0 0 1 .485.621l-1.5 6A.5.5 0 0 1 13 11H4a.5.5 0 0 1-.485-.379L1.61 3H.5A.5.5 0 0 1 0 2.5zM3.14 5l1.25 5h8.22l1.25-5H3.14zM5 13a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm-2 1a2 2 0 1 1 4 0 2 2 0 0 1-4 0zm9-1a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm-2 1a2 2 0 1 1 4 0 2 2 0 0 1-4 0z" />
                </svg>
              </span>
            </span>
          </button>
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
      className={styles.wish}
    >
      <Heart size={17} aria-hidden="true" />
    </button>
  );
}
