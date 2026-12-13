import {catalog} from "@/lib/database";
import {siteInfo} from "@/lib/catalog";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowUpLeft, Baby, CalendarDays, Contact, Glasses, MonitorSmartphone, ScanEye } from "lucide-react";
import { InteriorHeading } from "@/components/ui/InteriorHeading";
import { VisionTest } from "@/components/exam/VisionTest";
import interior from "@/components/ui/interior.module.css";

import { BOOKING, SPECIALIST } from "@/lib/content";
import { faNum, toman } from "@/lib/format";
import styles from "./services.module.css";

export const metadata: Metadata = {
  title: "خدمات بینایی‌سنجی",
  description: "معاینه‌ی تخصصی چشم، بینایی‌سنجی کودکان، مشاوره‌ی عدسی و فریم زیر نظر سرکار خانم فخیمی؛ ویزیت رایگان با رزرو آنلاین.",
};

const ICONS = { exam: ScanEye, kids: Baby, lens: Contact, frame: Glasses, screen: MonitorSmartphone };

export default function ServicesPage() {
  const data=catalog(), SITE=siteInfo(data), SERVICES=data.services;
  const photos={exam:"services",kids:"kids",lens:"contact-lens",frame:"frame-guide",screen:"blue-light"};
  return (
    <div className={interior.page}>
      <div className={interior.shell}>
        <InteriorHeading title={<>خدمات <span>بینایی‌سنجی</span></>}
          description={`ویزیت ${SPECIALIST.name} رایگان است. هزینهٔ رزرو نوبت ${toman(BOOKING.fee)} است.`}
          photo="/images/hero/services.webp">
          <Link href="/booking" className={interior.primary}>رزرو نوبت <ArrowUpLeft size={17} aria-hidden="true" /></Link>
          <a href="#vision-test" className={interior.secondary}>تست آنلاین <ArrowDown size={16} aria-hidden="true" /></a>
        </InteriorHeading>

        <section aria-labelledby="service-list">
          <h2 id="service-list" className={interior.sectionTitle}>انتخاب خدمت</h2>
          <div className={styles.grid}>
            {SERVICES.map((service) => {
              const Icon = ICONS[service.id];
              return (
                <article key={service.id} className={styles.service}>
                  <div className={styles.photo} style={{backgroundImage:'url(/images/hero/'+photos[service.id]+'.webp)'}}/>
                  <span className={styles.icon}><Icon size={24} strokeWidth={1.6} aria-hidden="true" /></span>
                  <h3>{service.title}</h3>
                  <p>{service.desc}</p>
                  <div className={styles.serviceFooter}>
                    <span>حدود {faNum(service.minutes)} دقیقه</span>
                    <Link href={`/booking?service=${service.id}`} className={interior.secondary} aria-label={`رزرو ${service.title}`}>
                      رزرو <ArrowUpLeft size={16} aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
            <div className={`${styles.service} ${styles.hours}`}>
              <CalendarDays size={28} strokeWidth={1.5} aria-hidden="true" />
              <h3>ساعات معاینه</h3>
              <p>{SITE.hours}<br />{SITE.closed} تعطیل است.</p>
              <Link href="/contact" className={styles.visit}>آدرس و مسیر مراجعه <ArrowUpLeft size={16} aria-hidden="true" /></Link>
            </div>
          </div>
        </section>

        <section id="vision-test" className={styles.test} aria-labelledby="test-title">
          <h2 id="test-title" className={interior.sectionTitle}>تست بینایی آنلاین</h2>
          <VisionTest />
        </section>
      </div>
    </div>
  );
}
