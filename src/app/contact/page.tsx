import type { Metadata } from "next";
import { Clock, MapPin, MessageCircle, Phone, Send, Smartphone } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { VisitUs } from "@/components/home/Sections";
import { Faq } from "@/components/ui/Faq";
import { SectionTitle } from "@/components/ui/Reveal";
import { SITE } from "@/lib/format";

export const metadata: Metadata = {
  title: "تماس با ما",
  description: "آدرس، تلفن و ساعت کاری عینک ساهور مشهد. مشاوره در واتس‌اپ و بله.",
};

const CONTACT_FAQ = [
  { q: "ساعت کاری گالری چیست؟", a: `${SITE.hours}. ${SITE.closed} تعطیل هستیم.` },
  { q: "برای معاینه باید نوبت بگیرم؟", a: "بله، توصیه می‌کنیم از صفحه‌ی معاینه نوبت رزرو کنید یا تماس بگیرید تا معطل نشوید." },
  { q: "به شهرهای دیگر ارسال دارید؟", a: "بله، سفارش‌های اینترنتی به سراسر ایران ارسال می‌شوند." },
  { q: "می‌توانم قبل از خرید مشاوره بگیرم؟", a: "حتماً. از طریق تلفن، واتس‌اپ یا بله با ما در ارتباط باشید." },
];

export default function ContactPage() {
  const cards = [
    { icon: Smartphone, t: "موبایل", v: SITE.mobile, href: SITE.mobileHref, ltr: true },
    { icon: Phone, t: "تلفن ثابت", v: SITE.phone, href: SITE.phoneHref, ltr: true },
    { icon: MessageCircle, t: "واتس‌اپ", v: "ارسال پیام", href: SITE.whatsapp },
    { icon: Send, t: "پیام‌رسان بله", v: "مشاوره‌ی آنلاین", href: SITE.bale },
    { icon: MapPin, t: "آدرس", v: SITE.address, href: SITE.neshan },
    { icon: Clock, t: "ساعت کاری", v: SITE.hours },
  ];
  return (
    <>
      <PageHero kicker="CONTACT" title={<>بیایید <span className="prism-text">ببینیم‌تان</span></>} sub="سؤال، مشاوره یا هماهنگی نوبت؛ از هر راهی که راحت‌ترید با ما در ارتباط باشید." />
      <section className="mx-auto grid max-w-7xl gap-4 px-5 pb-20 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => {
          const inner = (
            <>
              <c.icon className="size-6 text-sun" strokeWidth={1.5} />
              <p className="mt-6 text-sm text-mute">{c.t}</p>
              <p className="mt-1 text-lg font-black" dir={c.ltr ? "ltr" : undefined} style={c.ltr ? { textAlign: "right" } : undefined}>
                {c.v}
              </p>
            </>
          );
          return c.href ? (
            <a key={c.t} href={c.href} target={c.href.startsWith("http") ? "_blank" : undefined} rel="noopener" className="rounded-3xl border border-line bg-panel p-7 transition hover:border-fg/25">
              {inner}
            </a>
          ) : (
            <div key={c.t} className="rounded-3xl border border-line bg-panel p-7">{inner}</div>
          );
        })}
      </section>
      <VisitUs />
      <section className="mx-auto grid max-w-7xl gap-10 px-5 pt-28 lg:grid-cols-[1fr_1.5fr]">
        <SectionTitle kicker="FAQ" title="پرسش‌های پرتکرار" />
        <Faq items={CONTACT_FAQ} />
      </section>
    </>
  );
}
