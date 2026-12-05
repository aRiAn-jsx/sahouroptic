"use client";

import Image from "next/image";
import { Plus } from "lucide-react";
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
      {products.map((product, index) => (
        <li key={product.slug} className={styles.productCard}>
          <div className={styles.cardPhoto}>
            <bdi>{modelNumber(index)}</bdi>
            <Image src={product.image} alt="" fill unoptimized sizes="(max-width: 650px) 45vw, 23vw" />
          </div>
          <div className={styles.cardContent}>
            <h3>{product.name}</h3>
            <p>{product.material} · {product.shape}</p>
            <strong>{toman(product.price)}</strong>
          </div>
          <div className={styles.cardActions}>
            <button type="button" aria-pressed={active === index} onClick={() => onPreview(index)}>نمایش در ویترین</button>
            <button type="button" disabled={!product.inStock} aria-label={`افزودن ${product.name} به سبد خرید`} onClick={() => onAdd(product)}>
              {product.inStock ? <Plus size={20} /> : "ناموجود"}
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
