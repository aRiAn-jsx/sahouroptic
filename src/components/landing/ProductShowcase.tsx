"use client";

import { ProductCard } from "@/components/shop/ProductCard";
import { getProduct } from "@/lib/products";
import type { ShowroomProduct } from "./productsData";
import styles from "./landing.module.css";

export function ProductShowcase({ products, active, onPreview, onAdd }: {
  products: ShowroomProduct[];
  active: number;
  onPreview: (index: number) => void;
  onAdd: (product: ShowroomProduct) => void;
}) {
  return (
    <ul className={styles.productGrid}>
      {products.map((item, index) => {
        const catalogProduct = getProduct(item.slug);
        if (!catalogProduct) return null;
        return (
          <li key={item.slug} className={styles.productGridItem}>
            <ProductCard
              product={catalogProduct}
              showWishlist={false}
              onPreview={() => onPreview(index)}
              previewActive={active === index}
              onAdd={() => onAdd(item)}
            />
          </li>
        );
      })}
    </ul>
  );
}
