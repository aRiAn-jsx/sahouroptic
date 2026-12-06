"use client";

import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";
import { CATEGORIES, SKIN_TYPES, type Product } from "@/lib/products";
import { faNum, toman } from "@/lib/format";
import { useHydrated, useShop } from "@/lib/store";
import { ProductThumb } from "./ProductThumb";
import styles from "./shop.module.css";

export function ProductCard({ product }: { product: Product }) {
  const hydrated = useHydrated();
  const wished = useShop((state) => state.wishlist.includes(product.slug));
  const toggleWish = useShop((state) => state.toggleWish);
  const add = useShop((state) => state.add);
  const href = `/shop/${product.slug}`;
  const discount = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;

  return (
    <article className={styles.productCard}>
      <Link href={href} aria-label={`مشاهدهٔ ${product.name}`} className={styles.productImage}>
        <div className={styles.productArtwork} aria-hidden="true">
          <ProductThumb product={product} />
        </div>
        <div className={styles.badges}>
          {!product.inStock && <span>ناموجود</span>}
          {discount > 0 && <span data-sale>{faNum(discount)}٪ تخفیف</span>}
          {product.isNew && <span>جدید</span>}
        </div>
        {product.look && <span className={styles.frameView}>نمای سه‌بعدی</span>}
      </Link>
      <button
        type="button"
        onClick={() => toggleWish(product.slug)}
        aria-label={`علاقه‌مندی: ${product.name}`}
        aria-pressed={hydrated && wished}
        className={styles.wish}
      >
        <Heart size={18} aria-hidden="true" />
      </button>
      <div className={styles.productBody}>
        <div className={styles.productMeta}>
          <span>{CATEGORIES[product.category].fa}</span>
          <bdi>{product.brand}</bdi>
        </div>
        <h3><Link href={href}>{product.name}</Link></h3>
        <p className={styles.productSpec}>
          {product.skinTypes ? product.skinTypes.map((type) => SKIN_TYPES[type]).join("، ") : product.material}
        </p>
        <div className={styles.productPurchase}>
          <div>
            {product.oldPrice && discount > 0 && <del>{toman(product.oldPrice)}</del>}
            <strong>{toman(product.price)}</strong>
          </div>
          <button
            type="button"
            disabled={!product.inStock}
            onClick={() => add({ key: product.slug, slug: product.slug, name: product.name, price: product.price })}
            aria-label={`افزودن به سبد، ${product.name}`}
            className={styles.addProduct}
          >
            <ShoppingBag size={17} aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
