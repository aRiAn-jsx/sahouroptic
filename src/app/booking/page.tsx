import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Clock3, MapPin } from "lucide-react";
import { BookingWizard } from "@/components/booking/BookingWizard";
import styles from "@/components/booking/booking.module.css";
import interior from "@/components/ui/interior.module.css";
import { InteriorHeading } from "@/components/ui/InteriorHeading";
import { BOOKING, SERVICES } from "@/lib/content";
import { SITE, toman } from "@/lib/format";

export const metadata: Metadata = {
  title: "رزرو آنلاین نوبت",
  description: "انتخاب خدمت و زمان معاینه یا مشاوره در عینک ساهور مشهد، با ویزیت رایگان و هزینهٔ رزرو مشخص.",
};

async function WizardFromParams({ searchParams }: Pick<PageProps<"/booking">, "searchParams">) {
  const { service } = await searchParams;
  const initial = SERVICES.find((item) => item.id === service)?.id;
  return <BookingWizard key={initial ?? "services"} initialService={initial} />;
}

export default function BookingPage({ searchParams }: PageProps<"/booking">) {
  return (
    <div className={interior.page}>
      <div className={interior.shell}>
        <InteriorHeading title="رزرو نوبت"
          description="برای معاینهٔ چشم یا مشاورهٔ انتخاب عدسی و فریم، خدمت و زمان مناسب را انتخاب کنید."
          photo="/images/hero/booking.webp">
          <div className={styles.bookingFacts}>
            <dl>
              <div><dt>هزینهٔ ویزیت</dt><dd>رایگان</dd></div>
              <div><dt>هزینهٔ رزرو</dt><dd>{toman(BOOKING.fee)}</dd></div>
            </dl>
            <p>پرداخت و پیامک‌ها در این نسخه آزمایشی‌اند.</p>
          </div>
          <Link href="/booking/manage" className={interior.secondary}><Clock3 size={16} aria-hidden="true" /> پیگیری یا جابه‌جایی نوبت</Link>
        </InteriorHeading>
        <Suspense fallback={<div className={interior.placeholder} role="status" aria-label="در حال بارگذاری مراحل رزرو" />}>
          <WizardFromParams searchParams={searchParams} />
        </Suspense>
        <div className={styles.visitAddress}><MapPin size={17} aria-hidden="true" /><a href={SITE.neshan}>{SITE.address}</a></div>
      </div>
    </div>
  );
}
