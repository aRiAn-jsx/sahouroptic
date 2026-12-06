import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpLeft, CalendarDays, Clock3, MapPin, MessageCircle, Phone, Send, Smartphone } from "lucide-react";
import { Faq } from "@/components/ui/Faq";
import interior from "@/components/ui/interior.module.css";
import glass from "@/components/ui/optical-glass.module.css";
import surface from "@/components/ui/light-reflection.module.css";
import { SITE } from "@/lib/format";
import styles from "./contact.module.css";

export const metadata: Metadata = {
  title: "تماس با ما",
  description: "آدرس، تلفن و ساعت کاری عینک ساهور مشهد. مشاوره در واتس‌اپ و بله.",
};

const CONTACT_FAQ = [
  { q: "ساعت کاری گالری چیست؟", a: `${SITE.hours}. ${SITE.closed} تعطیل هستیم.` },
  { q: "برای معاینه باید نوبت بگیرم؟", a: "بله، توصیه می‌کنیم آنلاین نوبت بگیرید یا پیش از مراجعه تماس بگیرید." },
  { q: "به شهرهای دیگر ارسال دارید؟", a: "بله، سفارش‌های اینترنتی به سراسر ایران ارسال می‌شوند." },
  { q: "می‌توانم قبل از خرید مشاوره بگیرم؟", a: "حتماً. از طریق تلفن، واتس‌اپ یا بله با ما در ارتباط باشید." },
];

const CHANNELS = [
  { label: "تلفن ثابت", value: SITE.phone, href: SITE.phoneHref, icon: Phone, phone: true },
  { label: "موبایل", value: SITE.mobile, href: SITE.mobileHref, icon: Smartphone, phone: true },
  { label: "واتس‌اپ", value: "ارسال پیام", href: SITE.whatsapp, icon: MessageCircle, phone: false },
  { label: "پیام‌رسان بله", value: "گفت‌وگو با ساهور", href: SITE.bale, icon: Send, phone: false },
];

export default function ContactPage() {
  return (
    <div className={interior.page}>
      <div className={interior.shell}>
        <section className={styles.hero} aria-labelledby="contact-title">
          <div className={styles.heroCopy}>
            <p className={styles.locationLabel}><MapPin size={16} aria-hidden="true" /> عینک ساهور، مشهد</p>
            <h1 id="contact-title">تماس <span>با ما</span></h1>
            <p className={styles.lead}>برای انتخاب عینک، هماهنگی معاینه یا پیگیری سفارش، با ساهور در ارتباط باشید.</p>
            <div className={styles.actions}>
              <a href={SITE.phoneHref} className={interior.primary}><Phone size={17} aria-hidden="true" /> تماس با ساهور</a>
              <a href="#contact-channels" className={interior.secondary}>راه‌های ارتباطی <ArrowDown size={16} aria-hidden="true" /></a>
            </div>
          </div>
          <div className={styles.visit}>
            <Image src="/images/mint-wall.webp" alt="" fill sizes="(max-width: 760px) 90vw, 680px" className={styles.visitArt} />
            <div className={styles.orbit} aria-hidden="true"><MapPin size={32} strokeWidth={1.5} /></div>
            <div className={styles.visitGlass}>
              <span className={`${surface.reflection} ${surface.entrance}`} aria-hidden="true" />
              <h2>مراجعه به ساهور</h2>
              <address>{SITE.address}</address>
              <p className={styles.hours}><Clock3 size={16} aria-hidden="true" /><span>{SITE.hours}<small>{SITE.closed} تعطیل</small></span></p>
              <a href={SITE.neshan} target="_blank" rel="noopener" className={styles.mapLink}>مسیریابی در نشان <ArrowUpLeft size={17} aria-hidden="true" /></a>
            </div>
          </div>
        </section>

        <section id="contact-channels" className={styles.channels} aria-labelledby="channels-title">
          <h2 id="channels-title">راه‌های ارتباطی</h2>
          <ul className={styles.channelGrid}>
            {CHANNELS.map(({ label, value, href, icon: Icon, phone }) => (
              <li key={label}>
                <a href={href} target={phone ? undefined : "_blank"} rel={phone ? undefined : "noopener"}
                  className={`${styles.channel} ${glass.glass}`}>
                  <span className={styles.channelIcon}><Icon size={20} strokeWidth={1.65} aria-hidden="true" /></span>
                  <span className={styles.channelCopy}><span>{label}</span><strong><bdi dir={phone ? "ltr" : "auto"}>{value}</bdi></strong></span>
                  <ArrowUpLeft className={styles.channelArrow} size={16} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.questions} aria-labelledby="contact-faq">
          <div>
            <h2 id="contact-faq">پرسش‌های پرتکرار</h2>
            <Link href="/booking" className={interior.secondary}><CalendarDays size={17} aria-hidden="true" /> رزرو آنلاین نوبت</Link>
          </div>
          <Faq items={CONTACT_FAQ} />
        </section>
      </div>
    </div>
  );
}
