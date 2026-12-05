import { LandingMerchandising } from "@/components/landing/LandingMerchandising";
import { getShowroomProducts } from "@/components/landing/productsData";
import { LogoMark } from "@/components/layout/Logo";
import Elias from "@/components/ui/elias-author-hero";
import { SITE } from "@/lib/format";
import "./editorial-fonts.css";

export default function Home() {
  return (
    <>
      <Elias
        brand={{ name: "عینک ساهور — صفحهٔ اصلی", href: "/", mark: <LogoMark className="h-auto w-24 md:w-28" /> }}
        name={{ first: "Sahour", last: "Optic" }}
        navLinks={{
          left: [{ label: "خانه دو", href: "/home-2" }, { label: "فروشگاه", href: "/shop" }],
          right: [{ label: "خدمات", href: "/services" }, { label: "معرفی متخصص", href: "/about" }],
        }}
        navCta={{ label: "رزرو مشاوره", href: "/booking" }}
        navStatus={{ label: "ساهور اپتیک", detail: "مشهد" }}
        intro={{
          roles: ["فریم طبی", "عینک آفتابی", "بینایی‌سنجی"],
          headline: ["عینکی برای", "نگاه شما"],
          description: "فریم‌های ساهور را ببینید یا برای معاینه و انتخاب عدسی وقت بگیرید.",
        }}
        portrait={{ src: "/images/editorial/portrait.webp", alt: "مدل با فریم گرد فلزی", width: 1072, height: 1336 }}
        socialLinks={[{ label: "واتساپ", href: SITE.whatsapp }, { label: "مسیریابی", href: SITE.neshan }]}
      />
      <LandingMerchandising products={getShowroomProducts()} />
    </>
  );
}
