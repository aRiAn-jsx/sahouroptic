import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft, Glasses, MoonStar, MoreHorizontal, Sparkles, Sun } from "lucide-react";
import { faNum, toman } from "@/lib/format";
import { CATEGORIES } from "@/lib/products";
import type { ShowroomProduct } from "./productsData";
import styles from "./merchandising.module.css";

const categories = [
  { id: "optical", icon: Glasses },
  { id: "sunglasses", icon: Sun },
  { id: "night", icon: MoonStar },
] as const;

type Offer = ShowroomProduct & { oldPrice: number };

function isOffer(product: ShowroomProduct): product is Offer {
  return product.inStock && product.oldPrice !== undefined && product.oldPrice > product.price;
}

function OfferCard({ product, onAdd }: { product: Offer; onAdd: (product: ShowroomProduct) => void }) {
  const discount = Math.floor((1 - product.price / product.oldPrice) * 100);
  const photo = product.cardImage ?? product.image;

  return (
    <article className={styles.offerCard}>
      <Link
        href={`/shop/${product.slug}`}
        className={`${styles.offerPhoto} ${product.cardImage ? styles.photoCover : ""}`}
        aria-label={product.name}
      >
        <span className={styles.discount}>{faNum(discount)}٪ تخفیف</span>
        <span className={styles.cardMark} aria-hidden="true">
          <Sparkles size={15} strokeWidth={2} />
        </span>
        <Image src={photo} alt={product.name} fill sizes="(max-width: 680px) 76vw, 29vw" unoptimized />
        <span className={styles.photoDots} aria-hidden="true">
          <i className={styles.dotActive} />
          <i />
          <i />
          <i />
        </span>
      </Link>
      <div className={styles.offerBody}>
        <h3><Link href={`/shop/${product.slug}`}>{product.name}</Link></h3>
        <p className={styles.offerSub}>{product.material} · {product.shape}</p>
        <p className={styles.offerDesc}>{product.description}</p>
        <div className={styles.offerPurchase}>
          <div className={styles.pricePill}>
            <strong>{toman(product.price)}</strong>
            <del>{toman(product.oldPrice)}</del>
          </div>
          {/* From Uiverse.io by JaydipPrajapati1910 - https://uiverse.io/JaydipPrajapati1910/quick-stingray-2
              MIT License, Copyright (c) JaydipPrajapati1910 (Jaydip Prajapati) */}
          <button
            type="button"
            data-tooltip={toman(product.price)}
            className={styles.uiverseBuyBtn}
            aria-label={`افزودن ${product.name} به سبد خرید`}
            onClick={() => onAdd(product)}
          >
            <span className={styles.uiverseBuyWrapper}>
              <span className={styles.uiverseBuyText}>خرید</span>
              <span className={styles.uiverseBuyIcon} aria-hidden="true">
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
  onAdd: (product: ShowroomProduct) => void;
}) {
  const offers = products.filter(isOffer).slice(0, 3);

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
          <div className={styles.offerFrame}>
            <div className={styles.offerHeading}>
              <div>
                <h2 id="offers-title">تخفیف‌های ویژه</h2>
                <p>فریم‌های منتخب با شرایط ویژه‌ی خرید آنلاین</p>
              </div>
              <Link href="/shop" className={styles.offerAllLink}>
                همه‌ی تخفیف‌ها <ArrowUpLeft size={16} aria-hidden="true" />
              </Link>
            </div>
            <div className={styles.offerGrid}>
              {offers.map((offer) => <OfferCard key={offer.slug} product={offer} onAdd={onAdd} />)}
            </div>
          </div>
          <Link href="/shop" className={styles.more}>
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
