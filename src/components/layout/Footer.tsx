"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { Logo } from "./Logo";
import { SITE } from "@/lib/format";
import { CATEGORIES, type CategoryId } from "@/lib/products";
import landingStyles from "@/components/landing/landing.module.css";

export function Footer() {
  const pathname = usePathname();
  if (pathname === "/") {
    return (
      <footer className={landingStyles.footer}>
        <div><Logo /><p>{SITE.address}</p></div>
        <nav aria-label="دسترسی‌های پایین صفحه">
          <Link href="/shop">فروشگاه</Link>
          <Link href="/home-2">ویترین فریم‌ها</Link>
          <Link href="/booking">رزرو مشاوره</Link>
          <Link href="/contact">تماس</Link>
        </nav>
        <a href={SITE.phoneHref} dir="ltr">{SITE.phone}</a>
      </footer>
    );
  }

  return (
    <footer className="relative mt-24 overflow-hidden border-t border-line bg-canvas/60">
      <div
        aria-hidden
        className="font-latin pointer-events-none absolute -bottom-10 left-1/2 -translate-x-1/2 select-none whitespace-nowrap text-[18vw] font-black leading-none text-fg/[0.025]"
      >
        SAHOUR
      </div>
      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-5">
          <Logo />
          <p className="text-sm leading-7 text-mute">
            مرکز تخصصی بینایی‌سنجی و گالری عینک در مشهد. هر فریم پیش از رسیدن به ویترین، از فیلتر کیفیت
            {" "}{SITE.optometrist}{" "}می‌گذرد.
          </p>
          <div className="flex gap-2">
            <a href={SITE.whatsapp} target="_blank" rel="noopener" className="rounded-full border border-line p-2.5 text-mute transition hover:text-mint" aria-label="واتس‌اپ">
              <MessageCircle className="size-4" />
            </a>
            <a href={SITE.bale} target="_blank" rel="noopener" className="rounded-full border border-line p-2.5 text-mute transition hover:text-sky" aria-label="بله">
              <Send className="size-4" />
            </a>
            <a href={SITE.mobileHref} className="rounded-full border border-line p-2.5 text-mute transition hover:text-sun" aria-label="تماس">
              <Phone className="size-4" />
            </a>
          </div>
        </div>

        <div>
          <h3 className="mb-5 font-bold">فروشگاه</h3>
          <ul className="space-y-3 text-sm text-mute">
            {(Object.keys(CATEGORIES) as CategoryId[]).map((c) => (
              <li key={c}>
                <Link href={`/shop?cat=${c}`} className="transition hover:text-fg">
                  {CATEGORIES[c].fa}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/configurator" className="prism-text font-bold">طراحی عینک سه‌بعدی</Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-5 font-bold">دسترسی سریع</h3>
          <ul className="space-y-3 text-sm text-mute">
            <li><Link href="/booking" className="hover:text-fg">رزرو آنلاین نوبت</Link></li>
            <li><Link href="/booking/manage" className="hover:text-fg">پیگیری و جابجایی نوبت</Link></li>
            <li><Link href="/services" className="hover:text-fg">خدمات</Link></li>
            <li><Link href="/gallery" className="hover:text-fg">گالری تصاویر</Link></li>
            <li><Link href="/services#vision-test" className="hover:text-fg">تست بینایی آنلاین</Link></li>
            <li><Link href="/blog" className="hover:text-fg">مجله‌ی عینک</Link></li>
            <li><Link href="/about" className="hover:text-fg">معرفی متخصص</Link></li>
            <li><Link href="/contact" className="hover:text-fg">تماس با ما</Link></li>
            <li><Link href="/wishlist" className="hover:text-fg">علاقه‌مندی‌ها</Link></li>
          </ul>
        </div>

        <div className="space-y-4 text-sm text-mute">
          <h3 className="mb-5 font-bold text-fg">تماس</h3>
          <a href={SITE.neshan} target="_blank" rel="noopener" className="flex gap-3 hover:text-fg">
            <MapPin className="mt-0.5 size-4 shrink-0" /> {SITE.address}
          </a>
          <a href={SITE.mobileHref} className="flex gap-3 hover:text-fg">
            <Phone className="mt-0.5 size-4 shrink-0" /> <span dir="ltr">{SITE.mobile}</span>
          </a>
          <a href={SITE.phoneHref} className="flex gap-3 hover:text-fg">
            <Phone className="mt-0.5 size-4 shrink-0" /> <span dir="ltr">{SITE.phone}</span>
          </a>
          <p className="flex gap-3">
            <Clock className="mt-0.5 size-4 shrink-0" /> {SITE.hours}
          </p>
          <div className="flex gap-3 pt-2">
            <div className="grid h-20 w-20 place-items-center rounded-xl border border-dashed border-line text-center text-[10px] leading-5">
              نماد اعتماد
              <br />
              الکترونیکی
            </div>
            <div className="grid h-20 w-20 place-items-center rounded-xl border border-dashed border-line text-center text-[10px] leading-5">
              طرف قرارداد
              <br />
              بیمه‌ها
            </div>
          </div>
        </div>
      </div>
      <div className="relative border-t border-line py-6 text-center text-xs text-mute">
        © ۱۴۰۵ {SITE.name} — تمامی حقوق محفوظ است.
      </div>
    </footer>
  );
}
