import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingWizard } from "@/components/booking/BookingWizard";
import { PageHero } from "@/components/ui/PageHero";
import { SERVICES, type ServiceId } from "@/lib/content";

export const metadata: Metadata = {
  title: "رزرو آنلاین نوبت",
  description: "رزرو آنلاین نوبت معاینه‌ی چشم با ویزیت رایگان؛ پرداخت هزینه‌ی رزرو و امکان جابجایی تا همان روز.",
};

async function WizardFromParams({ searchParams }: Pick<PageProps<"/booking">, "searchParams">) {
  const { service } = await searchParams;
  const initial = SERVICES.find((s) => s.id === service)?.id as ServiceId | undefined;
  return <BookingWizard initialService={initial} />;
}

export default function BookingPage({ searchParams }: PageProps<"/booking">) {
  return (
    <>
      <PageHero
        kicker="BOOK A VISIT"
        title={<>رزرو نوبت، <span className="prism-text">ویزیت رایگان</span></>}
        sub="خدمت و زمان را انتخاب کنید و هزینه‌ی رزرو را آنلاین بپردازید. تا همان روز نوبت می‌توانید زمان را جابجا کنید."
      />
      <section className="mx-auto max-w-7xl px-5">
        <Suspense fallback={<div className="h-[60vh] rounded-[2rem] bg-panel" />}>
          <WizardFromParams searchParams={searchParams} />
        </Suspense>
      </section>
    </>
  );
}
