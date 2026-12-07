"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft, Heart, MoonStar, ShoppingBag, Tag } from "lucide-react";
import { faNum, toman } from "@/lib/format";
import { CATEGORIES, PRODUCTS } from "@/lib/products";
import { useHydrated, useShop } from "@/lib/store";
import type { ShowroomProduct } from "@/components/landing/productsData";
import styles from "./merchandising.module.css";
import surface from "@/components/ui/light-reflection.module.css";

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

function OfferCard({
  product,
  tone,
  onAdd,
}: {
  product: Offer;
  tone: string;
  onAdd: (product: ShowroomProduct) => void;
}) {
  const discount = Math.round(discountRate(product) * 100);
  const hydrated = useHydrated();
  const wished = useShop((state) => state.wishlist.includes(product.slug));
  const toggleWish = useShop((state) => state.toggleWish);
  const href = `/shop/${product.slug}`;

  return (
    <article className={styles.offerCard} data-tone={tone}>
      <Link href={href} className={styles.offerPhoto} aria-label={`مشاهدهٔ ${product.name}`}>
        <span className={surface.reflection} aria-hidden="true" />
        <span className={styles.discount}>{faNum(discount)}٪ تخفیف</span>
        <Image src={product.image} alt="" fill sizes="(max-width: 760px) 74vw, (max-width: 1360px) 28vw, 360px" />
      </Link>
      <button
        type="button"
        className={styles.wishlist}
        aria-label={`${product.name} در علاقه‌مندی‌ها`}
        aria-pressed={hydrated && wished}
        onClick={() => toggleWish(product.slug)}
      >
        <Heart size={18} aria-hidden="true" />
      </button>
      <div className={styles.offerBody}>
        <h3><Link href={href}>{product.name}</Link></h3>
        <p>{[product.material, product.shape, product.lens].filter(Boolean).join(" · ")}</p>
        <div className={styles.offerPurchase}>
          <div className={styles.prices}>
            <span className="sr-only">قیمت پیش از تخفیف</span>
            <del>{toman(product.oldPrice)}</del>
            <span className="sr-only">قیمت پس از تخفیف</span>
            <strong>{toman(product.price)}</strong>
          </div>
          <button type="button" aria-label={`افزودن ${product.name} به سبد خرید`} onClick={() => onAdd(product)}>
            افزودن به سبد <ShoppingBag size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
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
              {offers.map((offer, index) => (
                <OfferCard key={offer.slug} product={offer} tone={["cool", "warm", "stone"][index]} onAdd={addToCart} />
              ))}
            </div>
          </div>
          <Link href="/shop" className={styles.more}>محصولات بیشتر <ArrowUpLeft size={18} aria-hidden="true" /></Link>
        </section>
      )}
    </div>
  );
}
