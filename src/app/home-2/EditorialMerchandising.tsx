"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft, MoonStar, Tag } from "lucide-react";
import { ProductCard } from "@/components/shop/ProductCard";
import { CATEGORIES, PRODUCTS, getProduct } from "@/lib/products";
import { useShop } from "@/lib/store";
import type { ShowroomProduct } from "@/components/landing/productsData";
import styles from "./merchandising.module.css";

const categories = [
  { id: "optical", image: "/images/frames/round.webp" },
  { id: "sunglasses", image: "/images/landing/brown.webp" },
  { id: "night", image: null },
  { id: "blue-control", image: "/images/landing/ivory.webp" },
] as const;

const hasNightEyewear = PRODUCTS.some((product) => product.category === "night" && product.inStock);

type Offer = ShowroomProduct & { oldPrice: number };

function isOffer(product: ShowroomProduct): product is Offer {
  return product.inStock && product.oldPrice !== undefined && product.oldPrice > product.price;
}

function discountRate({ price, oldPrice }: Offer) {
  return (oldPrice - price) / oldPrice;
}

export function EditorialMerchandising({ products }: { products: ShowroomProduct[] }) {
  const add = useShop((state) => state.add);
  const offers = products.filter(isOffer).sort((a, b) => discountRate(b) - discountRate(a)).slice(0, 3);

  function addToCart(product: ShowroomProduct) {
    const { slug, name, price } = product;
    add({ key: slug, slug, name, price });
  }

  return (
    <div className={styles.merchandising} dir="rtl">
      <section className={styles.categories} aria-labelledby="category-title">
        <h2 id="category-title">دسته‌بندی محصولات</h2>
        <ul className={styles.categoryList}>
          {categories.map(({ id, image }) => (
            <li key={id}>
              <Link href={`/shop?cat=${id}`} className={styles.category} data-category={id}>
                <span className={styles.categoryVisual} aria-hidden="true">
                  {image ? (
                    <Image src={image} alt="" fill sizes="(max-width: 480px) 42vw, 220px" />
                  ) : (
                    <MoonStar strokeWidth={1.35} />
                  )}
                </span>
                <span className={styles.categoryLabel}>
                  {CATEGORIES[id].fa}<ArrowUpLeft aria-hidden="true" />
                </span>
                {id === "night" && !hasNightEyewear && <span className={styles.categoryAvailability}>فعلاً ناموجود</span>}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      {offers.length > 0 && (
        <section className={styles.offers} aria-labelledby="offers-title">
          <div className={styles.offerFrame}>
            <div className={styles.offerHeading}>
              <Tag strokeWidth={1.4} aria-hidden="true" />
              <h2 id="offers-title">تخفیف‌های ویژه</h2>
            </div>
            <div className={styles.offerGrid}>
              {offers.map((offer) => {
                const catalogProduct = getProduct(offer.slug);
                if (!catalogProduct) return null;
                return (
                  <ProductCard
                    key={offer.slug}
                    product={catalogProduct}
                    onAdd={() => addToCart(offer)}
                  />
                );
              })}
            </div>
          </div>
          <Link href="/shop" className={styles.more}>محصولات بیشتر <ArrowUpLeft size={18} aria-hidden="true" /></Link>
        </section>
      )}
    </div>
  );
}
