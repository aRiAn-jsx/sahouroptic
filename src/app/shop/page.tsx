import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowDown, ArrowUpLeft } from "lucide-react";
import { ShopBrowser } from "@/components/shop/ShopBrowser";
import shop from "@/components/shop/shop.module.css";
import styles from "@/components/ui/interior.module.css";
import { CATEGORIES, type CategoryId } from "@/lib/products";

export const metadata: Metadata = {
  title: "فروشگاه عینک",
  description: "عینک طبی، آفتابی، کودک، بلوکنترل، ضد آفتاب و اکسسوری با فیلتر برند، دسته، نوع پوست، قیمت و موجودی.",
};

async function ShopFromParams({ searchParams }: Pick<PageProps<"/shop">, "searchParams">) {
  const { cat, sale } = await searchParams;
  const initial = typeof cat === "string" && Object.hasOwn(CATEGORIES, cat) ? (cat as CategoryId) : undefined;
  return <ShopBrowser key={initial ?? "all"} initialCat={initial} discountedOnly={sale === "1"} />;
}

export default function ShopPage({ searchParams }: PageProps<"/shop">) {
  return (
    <div className={styles.page}>
      <div className={styles.shell}>
        <section className={`${shop.hero} ${styles.wideHero}`} aria-labelledby="shop-title">
          <div className={`${styles.heroCopy} ${shop.heroCopy}`}>
            <p className={styles.context}>فروشگاه عینک ساهور</p>
            <h1 id="shop-title" className={styles.heroTitle}>فریم مناسب <span>نگاه شما</span></h1>
            <p className={styles.heroLead}>مدل‌های طبی، آفتابی و بلوکنترل را بر اساس فرم، برند و قیمت مقایسه کنید.</p>
            <div className={styles.heroLinks}>
              <Link href="#shop-products" className={styles.primary}>مشاهدهٔ محصولات <ArrowDown size={17} aria-hidden="true" /></Link>
              <Link href="/shop?sale=1#shop-products" className={styles.secondary}>تخفیف‌ها <ArrowUpLeft size={16} aria-hidden="true" /></Link>
            </div>
          </div>
          <div className={`${styles.heroArt} ${shop.heroArt}`}>
            <Image src="/images/editorial/shop-banner.webp" alt="دو فریم طبی روی سنگ در نور استودیو" fill sizes="(max-width: 720px) 100vw, 66vw" preload />
          </div>
        </section>
        <Suspense fallback={<div className={styles.placeholder} role="status" aria-label="در حال بارگذاری فروشگاه" />}>
          <ShopFromParams searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
