"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft, Eye } from "lucide-react";
import { toman } from "@/lib/format";
import { modelNumber, type ShowroomProduct } from "./productsData";
import styles from "./landing.module.css";

export function ProductShowcase({ products, active, onPreview, onAdd }: {
  products: ShowroomProduct[];
  active: number;
  onPreview: (index: number) => void;
  onAdd: (product: ShowroomProduct) => void;
}) {
  return (
    <ul className={styles.productGrid}>
      {products.map((product, index) => {
        const photo = product.cardImage ?? product.image;
        return (
          <li key={product.slug} className={styles.productCard}>
            <div className={`${styles.cardPhoto} ${product.cardImage ? styles.cardPhotoCover : ""}`}>
              <span className={styles.cardTag}>{product.category}</span>
              <button
                type="button"
                className={styles.cardPreviewBtn}
                aria-pressed={active === index}
                aria-label={`نمایش ${product.name} در ویترین`}
                title="نمایش در ویترین"
                onClick={() => onPreview(index)}
              >
                <Eye size={14} strokeWidth={2} />
              </button>
              <Link href={`/shop/${product.slug}`} className={styles.cardImageLink} aria-label={product.name}>
                <Image src={photo} alt={product.name} fill unoptimized sizes="(max-width: 650px) 45vw, 23vw" />
              </Link>
              <span className={styles.cardDots} aria-hidden="true">
                <i className={styles.cardDotActive} />
                <i />
                <i />
                <i />
              </span>
              <bdi className={styles.cardIndex}>{modelNumber(index)}</bdi>
            </div>
            <div className={styles.cardContent}>
              <h3><Link href={`/shop/${product.slug}`}>{product.name}</Link></h3>
              <p className={styles.cardSub}>{product.material} · {product.shape}</p>
              <p className={styles.cardDesc}>{product.description}</p>
            </div>
            <div className={styles.cardActions}>
              <span className={styles.cardPricePill}>{toman(product.price)}</span>
              <button
                type="button"
                className={styles.cardBuyPill}
                disabled={!product.inStock}
                aria-label={`افزودن ${product.name} به سبد خرید`}
                onClick={() => onAdd(product)}
              >
                <span>{product.inStock ? "خرید" : "ناموجود"}</span>
                {product.inStock && (
                  <span className={styles.cardBuyArrow} aria-hidden="true">
                    <ArrowUpLeft size={14} strokeWidth={2.3} />
                  </span>
                )}
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
