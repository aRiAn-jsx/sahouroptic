import styles from "./footer.module.css";
import Link from "next/link";
import { ArrowUpLeft, Clock3, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { Logo } from "./Logo";
import { BaladLogo, NeshanLogo } from "@/components/ui/MapBrandIcons";
import {catalog} from "@/lib/database";
import {siteInfo} from "@/lib/catalog";
import { CATEGORIES, type CategoryId } from "@/lib/products";

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

const STORE_LINKS: CategoryId[] = ["optical", "sunglasses", "night", "blue-control", "kids", "accessories"];

const SERVICE_LINKS = [
  { href: "/booking", label: "رزرو آنلاین نوبت" },
  { href: "/booking/manage", label: "پیگیری و جابه‌جایی نوبت" },
  { href: "/services", label: "خدمات بینایی‌سنجی" },
  { href: "/services#vision-test", label: "تست بینایی آنلاین" },
  { href: "/gallery", label: "گالری تصاویر" },
  { href: "/blog", label: "مجلهٔ عینک" },
  { href: "/about", label: "دربارهٔ ما و متخصص" },
];

export function Footer() {
  const SITE=siteInfo(catalog());
const SOCIALS = [
  { label: "اینستاگرام", href: SITE.instagram, icon: InstagramIcon, external: true },
  { label: "واتس‌اپ", href: SITE.whatsapp, icon: MessageCircle, external: true },
  { label: "پیام‌رسان بله", href: SITE.bale, icon: Send, external: true },
  { label: "تماس تلفنی", href: SITE.phoneHref, icon: Phone, external: false },
];


  return (
    <footer className={styles.footer}>
      <div className="mx-auto grid max-w-[1360px] gap-8 px-5 py-8 sm:px-9 sm:grid-cols-2 lg:grid-cols-12 lg:gap-6 lg:py-12">
        <div className="space-y-5 lg:col-span-4">
          <Logo />
          <p className="max-w-sm text-sm leading-7 text-[#53584f]">
            مرکز تخصصی بینایی‌سنجی و فروشگاه عینک ساهور در مشهد. معاینهٔ دقیق زیر نظر {SITE.optometrist}، انتخاب
            فریم متناسب با فرم صورت و نصب تخصصی عدسی.
          </p>
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            {SOCIALS.map(({ label, href, icon: Icon, external }) => (
              <a
                key={label}
                href={href}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer" : undefined}
                aria-label={label}
                className="grid size-10 place-items-center rounded-full border border-[#2d382e]/14 bg-[#faf9f6] text-[#3a463d] transition hover:border-[#2f563e] hover:bg-[#2f563e] hover:text-[#faf9f6]"
              >
                <Icon className="size-4" strokeWidth={1.8} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2">
          <h3 className="mb-4 text-base font-extrabold text-[#193e31]">فروشگاه</h3>
          <ul className="space-y-2.5 text-sm text-[#53584f]">
            {STORE_LINKS.map((id) => (
              <li key={id}>
                <Link href={`/shop?cat=${id}`} className="transition hover:text-[#2f563e]">
                  {CATEGORIES[id].fa}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/configurator" className="font-bold text-[#2f563e] transition hover:underline">
                طراحی عینک سه‌بعدی
              </Link>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h3 className="mb-4 text-base font-extrabold text-[#193e31]">خدمات و دسترسی</h3>
          <ul className="space-y-2.5 text-sm text-[#53584f]">
            {SERVICE_LINKS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="transition hover:text-[#2f563e]">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4 lg:col-span-4">
          <h3 className="text-base font-extrabold text-[#193e31]">مراجعهٔ حضوری و تماس</h3>
          <div className="space-y-3 rounded-2xl border border-[#2d382e]/10 bg-[#faf9f6] p-4 text-sm text-[#4a5047]">
            <a
              href={SITE.neshan}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-2.5 transition hover:text-[#2f563e]"
            >
              <MapPin className="mt-0.5 size-4 shrink-0 text-[#2f563e]" aria-hidden="true" />
              <span className="leading-6 font-semibold text-[#1b1b19]">{SITE.address}</span>
            </a>
            <div className="flex items-center gap-2.5">
              <Phone className="size-4 shrink-0 text-[#2f563e]" aria-hidden="true" />
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-semibold tabular-nums">
                <a href={SITE.phoneHref} dir="ltr" className="transition hover:text-[#2f563e]">
                  {SITE.phone}
                </a>
                <span className="text-[#2d382e]/25" aria-hidden="true">
                  ·
                </span>
                <a href={SITE.mobileHref} dir="ltr" className="transition hover:text-[#2f563e]">
                  {SITE.mobile}
                </a>
              </div>
            </div>
            <p className="flex items-start gap-2.5 text-xs leading-6 text-[#5d6359]">
              <Clock3 className="mt-1 size-4 shrink-0 text-[#2f563e]" aria-hidden="true" />
              <span>
                {SITE.hours} ({SITE.closed} تعطیل)
              </span>
            </p>
            <div className="flex flex-wrap items-center gap-2 border-t border-[#2d382e]/10 pt-3">
              <a
                href={SITE.neshan}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#2f563e]/25 bg-white px-3 py-1.5 text-xs font-bold text-[#2f563e] transition hover:border-[#2f563e] hover:bg-[#e8f2eb]"
              >
                <NeshanLogo className="size-4" />
                مسیریابی نشان
                <ArrowUpLeft className="size-3.5" aria-hidden="true" />
              </a>
              <a
                href={SITE.balad}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#2f563e]/25 bg-white px-3 py-1.5 text-xs font-bold text-[#2f563e] transition hover:border-[#2f563e] hover:bg-[#e8f2eb]"
              >
                <BaladLogo className="size-4" />
                مسیریابی بلد
                <ArrowUpLeft className="size-3.5" aria-hidden="true" />
              </a>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-bold text-[#4a5047] transition hover:text-[#2f563e]"
              >
                نقشه و تماس
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.bottom}>
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-5 py-5 text-xs sm:px-9">
          <p>© ۱۴۰۵ {SITE.name} مشهد — تمامی حقوق محفوظ است.</p>
          <div className="flex items-center gap-5">
            <Link href="/booking" className="font-semibold hover:underline">
              رزرو نوبت
            </Link>
            <Link href="/wishlist" className="font-semibold hover:underline">
              علاقه‌مندی‌ها
            </Link>
            <Link href="/contact" className="font-semibold hover:underline">
              تماس با ما
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
