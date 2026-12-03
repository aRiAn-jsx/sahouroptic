import { LogoMark } from "@/components/layout/Logo";
import Elias, { type EliasBook } from "@/components/ui/elias-author-hero";
import { SITE } from "@/lib/format";
import "./editorial-fonts.css";

const guides: EliasBook[] = [
  {
    title: "Optical", label: "راهنمای عینک طبی", coverLines: ["Optical", "frames"],
    topics: ["فریم", "اندازه", "راحتی"], art: "path",
    colors: { cover: "#dce8db", type: "#1d211f", spine: "#6eb08c" },
    chapter: "انتخاب فریم", chapterTitle: "تناسب با چهره",
    text: "فریم را روی صورت امتحان کنید. پل باید روی بینی راحت بنشیند و دسته‌ها پشت گوش فشار نیاورند.",
  },
  {
    title: "Sun", label: "راهنمای عینک آفتابی", coverLines: ["Sun", "lenses"],
    topics: ["عدسی", "نور", "رنگ"], art: "sunrise",
    colors: { cover: "#eee7d9", type: "#1d211f", spine: "#a2b5a5" },
    chapter: "انتخاب عدسی", chapterTitle: "برای روزهای روشن",
    text: "هنگام انتخاب عینک آفتابی، میزان محافظت در برابر پرتو فرابنفش را بررسی کنید. تیرگی عدسی به‌تنهایی این ویژگی را نشان نمی‌دهد.",
  },
];

export default function Home() {
  return (
    <Elias
      brand={{ name: "عینک ساهور — صفحهٔ اصلی", href: "/", mark: <LogoMark className="h-auto w-24 md:w-28" /> }}
      name={{ first: "Sahour", last: "Optic" }}
      navLinks={{
        left: [{ label: "خانه", href: "/", active: true }, { label: "فروشگاه", href: "/shop" }],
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
      books={guides}
      bookCard={{ href: "/shop", open: "ورق بزنید", close: "بستن و نمایش راهنمای بعدی", folio: "۱" }}
      letter={{
        eyebrow: "یادداشتی از ساهور", greeting: "برای نگاه شما،", stamp: "مهر ساهور",
        postmark: "مشهد", seal: "S", sealing: "از ساهور، برای شما", counter: "یادداشت",
        messages: ["وقتی فریم را امتحان می‌کنید، سرتان را کمی خم کنید. عینک باید راحت روی بینی بماند.", "برای مشاوره، عینک فعلی‌تان را همراه بیاورید تا دربارهٔ تجربهٔ استفاده از آن صحبت کنیم."],
      }}
      socialLinks={[{ label: "واتساپ", href: SITE.whatsapp }, { label: "مسیریابی", href: SITE.neshan }]}
      motion={{ cursor: { readLabel: "بخوانید" } }}
    />
  );
}
