import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpLeft, Baby, Contact, Glasses, MonitorSmartphone, ScanEye } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal, SectionTitle } from "@/components/ui/Reveal";
import { VisionTest } from "@/components/exam/VisionTest";
import { BOOKING, SERVICES, SPECIALIST } from "@/lib/content";
import { SITE, faNum, toman } from "@/lib/format";

export const metadata: Metadata = {
  title: "خدمات بینایی‌سنجی",
  description: "معاینه‌ی تخصصی چشم، بینایی‌سنجی کودکان، مشاوره‌ی عدسی و فریم زیر نظر سرکار خانم فخیمی؛ ویزیت رایگان با رزرو آنلاین.",
};

const ICONS = { exam: ScanEye, kids: Baby, lens: Contact, frame: Glasses, screen: MonitorSmartphone };

export default function ServicesPage() {
  return (
    <>
      <PageHero
        kicker="SERVICES"
        title={<>خدمات، <span className="prism-text">ویزیت رایگان</span></>}
        sub={`همه‌ی خدمات توسط ${SPECIALIST.name} انجام می‌شود. ویزیت رایگان است و فقط هزینه‌ی رزرو ${toman(BOOKING.fee)} آنلاین دریافت می‌شود.`}
      />

      <section className="mx-auto max-w-7xl px-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((s, i) => {
            const Icon = ICONS[s.id];
            return (
              <Reveal key={s.id} delay={i * 0.05}>
                <div className="flex h-full flex-col rounded-3xl border border-line bg-panel p-7">
                  <span className="grid size-12 place-items-center rounded-2xl bg-olive/12">
                    <Icon className="size-6 text-olive" strokeWidth={1.5} />
                  </span>
                  <h2 className="mt-6 text-lg font-black">{s.title}</h2>
                  <p className="mt-2 flex-1 text-sm leading-7 text-mute">{s.desc}</p>
                  <div className="mt-6 flex items-center justify-between border-t border-line pt-4 text-sm">
                    <span>
                      ویزیت: <b className="text-iris">رایگان</b> · حدود {faNum(s.minutes)} دقیقه
                    </span>
                    <Link href={`/booking?service=${s.id}`} className="flex items-center gap-1 font-black">
                      رزرو <ArrowUpLeft className="size-4" />
                    </Link>
                  </div>
                </div>
              </Reveal>
            );
          })}
          <Reveal delay={0.3}>
            <div className="prism-bg flex h-full flex-col justify-between rounded-3xl p-7">
              <p className="text-2xl font-black leading-snug">ساعات معاینه</p>
              <p className="mt-3 text-sm leading-7 text-canvas/85">{SITE.hours}<br />{SITE.closed} تعطیل است.</p>
              <Link href="/booking" className="mt-6 rounded-2xl bg-canvas py-3.5 text-center font-black text-fg">رزرو نوبت</Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section id="vision-test" className="mx-auto max-w-7xl scroll-mt-28 px-5 pt-28">
        <SectionTitle
          kicker="ONLINE VISION CHECK"
          title={<>تست بینایی <span className="prism-text">آنلاین</span></>}
          sub="یک بررسی سریع با چارت E؛ برای اینکه بدانید وقت معاینه رسیده یا نه."
        />
        <VisionTest />
      </section>
    </>
  );
}
