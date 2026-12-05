import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft, MoonStar, ShoppingBag } from "lucide-react";
import { faNum, toman } from "@/lib/format";
import { CATEGORIES } from "@/lib/products";
import type { ShowroomProduct } from "./productsData";
import styles from "./merchandising.module.css";

const categories = [
  { id: "optical", image: "/images/frames/round.webp" },
  { id: "sunglasses", image: "/images/landing/brown.webp" },
  { id: "night", image: null },
] as const;

type Offer = ShowroomProduct & { oldPrice: number };

function isOffer(product: ShowroomProduct): product is Offer {
  return product.inStock && product.oldPrice !== undefined && product.oldPrice > product.price;
}

function OfferCard({ product, onAdd }: { product: Offer; onAdd: (product: ShowroomProduct) => void }) {
  const discount = Math.floor((1 - product.price / product.oldPrice) * 100);

  return (
    <article className={styles.offerCard}>
      <Link href={`/shop/${product.slug}`} className={styles.offerPhoto} aria-label={product.name}>
        <span className={styles.discount}>{faNum(discount)}٪ تخفیف</span>
        <Image src={product.image} alt="" fill sizes="(max-width: 680px) 76vw, 29vw" unoptimized />
      </Link>
      <div className={styles.offerBody}>
        <h3><Link href={`/shop/${product.slug}`}>{product.name}</Link></h3>
        <p>{product.material} · {product.shape}</p>
        <div className={styles.offerPurchase}>
          <div className={styles.prices}>
            <del>{toman(product.oldPrice)}</del>
            <strong>{toman(product.price)}</strong>
          </div>
          <button type="button" aria-label={`افزودن ${product.name} به سبد خرید`} onClick={() => onAdd(product)}>
            <ShoppingBag size={19} />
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
        <h2 id="category-title">دسته‌بندی محصولات</h2>
        <ul className={styles.categoryList}>
          {categories.map(({ id, image }) => (
            <li key={id}>
              <Link href={`/shop?cat=${id}`} className={styles.category} data-category={id}>
                <span className={styles.categoryVisual} aria-hidden="true">
                  {image ? <Image src={image} alt="" fill sizes="(max-width: 680px) 27vw, 24vw" unoptimized /> : <MoonStar strokeWidth={1.35} />}
                </span>
                <span className={styles.categoryLabel}>{CATEGORIES[id].fa}<ArrowUpLeft size={18} aria-hidden="true" /></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      {offers.length > 0 && (
        <section className={styles.offers} aria-labelledby="offers-title">
          <div className={styles.offerFrame}>
            <div className={styles.offerHeading}>
              <h2 id="offers-title">تخفیف‌های ویژه</h2>
            </div>
            <div className={styles.offerGrid}>
              {offers.map((offer) => <OfferCard key={offer.slug} product={offer} onAdd={onAdd} />)}
            </div>
          </div>
          <Link href="/shop" className={styles.more}>محصولات بیشتر <ArrowUpLeft size={18} aria-hidden="true" /></Link>
        </section>
      )}
    </div>
  );
}
