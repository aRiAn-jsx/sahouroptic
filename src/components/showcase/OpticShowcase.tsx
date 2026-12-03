import Link from "next/link";
import { ArrowUpLeft, CalendarDays } from "lucide-react";
import { PRODUCTS } from "@/lib/products";
import { ProductGallery } from "./ProductGallery";
import { ScrollHero, type ShowcaseVariant } from "./ScrollHero";
import styles from "./Showcase.module.css";

const featuredProducts = PRODUCTS.filter((product) => product.look && product.inStock).slice(0, 5);

export function OpticShowcase({ variant }: { variant: ShowcaseVariant }) {
  const atelier = variant === "atelier";

  return (
    <div className={styles.showcase} data-variant={variant}>
      <ScrollHero variant={variant} />
      <ProductGallery products={featuredProducts} />
      <section className={`${styles.section} ${styles.consultation}`} aria-labelledby="consultation-title">
        <div className={styles.consultationCard}>
          <div>
            <p className={styles.eyebrow}><CalendarDays size={16} /> مشاوره و بینایی‌سنجی</p>
            <h2 id="consultation-title">برای انتخاب عینک مشاوره بگیرید</h2>
            <p>نوع خدمت و زمان نوبت را انتخاب کنید و برای بررسی بینایی یا انتخاب فریم به ساهور سر بزنید.</p>
          </div>
          <Link className={styles.primary} href="/booking">رزرو وقت مشاوره <ArrowUpLeft size={18} /></Link>
        </div>
        <Link className={styles.alternate} href={atelier ? "/" : "/home-2"}>
          {atelier ? "بازگشت به ویترین ساهور" : "ورود به آتلیهٔ نگاه"} <ArrowUpLeft size={18} />
        </Link>
      </section>
    </div>
  );
}
