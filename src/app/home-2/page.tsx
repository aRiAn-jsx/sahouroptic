import type { Metadata } from "next";
import { getShowroomProducts } from "@/components/landing/productsData";
import { LogoMark } from "@/components/layout/Logo";
import Elias from "@/components/ui/elias-author-hero";
import { SITE } from "@/lib/format";
import { EditorialMerchandising } from "./EditorialMerchandising";
import "../editorial-fonts.css";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "خانه دو" };

export default function HomeTwo() {
  const products = getShowroomProducts().map((product) =>
    product.slug === "lindberg-air-titanium-morten"
      ? { ...product, image: "/images/frames/round.webp", shape: "گرد" }
      : product,
  );

  return (
    <>
      <Elias
        hideNavbar
        className={styles.hero}
        brand={{ name: "عینک ساهور — صفحهٔ اصلی", href: "/", mark: <LogoMark className="h-auto w-24 md:w-28" /> }}
        name={{ first: "Sahour", last: "Optic" }}
        navLinks={{
          left: [{ label: "خانه یک", href: "/" }, { label: "فروشگاه", href: "/shop" }],
          right: [{ label: "خدمات", href: "/services" }, { label: "معرفی متخصص", href: "/about" }],
        }}
        navCta={{ label: "رزرو مشاوره", href: "/booking" }}
        navStatus={{ label: "ساهور اپتیک", detail: "مشهد" }}
        intro={{
          roles: ["فریم طبی", "عینک آفتابی", "بینایی‌سنجی"],
          headline: ["عینکی برای", "نگاه شما"],
          description: "فریم‌های ساهور را ببینید یا برای معاینه و انتخاب عدسی وقت بگیرید.",
        }}
        portrait={{
          src: "/images/editorial/optical-portrait.webp",
          alt: "خانمی با فریم طبی مستطیلی قهوه‌ای که دستش را روی دستهٔ عینک گذاشته است",
          width: 1072,
          height: 1340,
        }}
        socialLinks={[{ label: "واتساپ", href: SITE.whatsapp }, { label: "مسیریابی", href: SITE.neshan }]}
      />
      <EditorialMerchandising products={products} />
    </>
  );
}
