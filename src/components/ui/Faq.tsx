"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Plus } from "lucide-react";

export const FAQ_ITEMS = [
  { q: "هزینه‌ی ویزیت چقدر است؟", a: "ویزیت سرکار خانم فخیمی رایگان است. فقط هزینه‌ی رزرو ۱۵۰ هزار تومان برای قطعی شدن نوبت، آنلاین پرداخت می‌شود." },
  { q: "چطور نوبت بگیرم؟", a: "از صفحه‌ی رزرو، خدمت، روز و ساعت را انتخاب کنید، اطلاعاتتان را وارد و هزینه‌ی رزرو را پرداخت کنید. کد پیگیری پیامک می‌شود." },
  { q: "می‌توانم زمان نوبتم را عوض کنم؟", a: "بله. از صفحه‌ی «پیگیری نوبت» تا ۲ ساعت پیش از زمان نوبت، همان روز هم، می‌توانید زمان را جابجا کنید. هزینه‌ی رزرو به نوبت جدید منتقل می‌شود." },
  { q: "پیامک یادآوری می‌فرستید؟", a: "بله؛ برای ثبت، تأیید، جابجایی و لغو نوبت پیامک ارسال می‌شود و یک روز و دو ساعت قبل از نوبت هم یادآوری دریافت می‌کنید." },
  { q: "کدام بیمه‌ها را قبول دارید؟", a: "تأمین اجتماعی و سایر بیمه‌های طرف قرارداد که در صفحه‌ی اصلی آمده‌اند. برای سهم بیمه پیش از مراجعه تماس بگیرید." },
  { q: "امکان خرید اینترنتی محصولات هست؟", a: "ویترین فروشگاه با قیمت‌های جدید فعال است. سفارش را ثبت کنید تا برای هماهنگی پرداخت و ارسال با شما تماس بگیریم." },
];

export function Faq({ items = FAQ_ITEMS }: { items?: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const reducedMotion = useReducedMotion();
  return (
    <div className="divide-y divide-line rounded-3xl border border-line bg-panel">
      {items.map((it, i) => (
        <div key={it.q}>
          <button
            onClick={() => setOpen(open === i ? null : i)}
            className="flex w-full items-center justify-between gap-6 p-6 text-right"
            aria-expanded={open === i}
          >
            <span className="font-bold">{it.q}</span>
            <Plus aria-hidden="true" className={`size-5 shrink-0 text-mute transition-transform duration-300 motion-reduce:transition-none ${open === i ? "rotate-45 text-fg" : ""}`} />
          </button>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: reducedMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <p className="px-6 pb-6 leading-8 text-mute">{it.a}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}
