import type { Metadata } from "next";
import Link from "next/link";
import { Award, BadgeCheck, Briefcase, Lock, Stethoscope } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal, SectionTitle } from "@/components/ui/Reveal";
import { BOOKING, SPECIALIST } from "@/lib/content";
import { toman } from "@/lib/format";

export const metadata: Metadata = {
  title: "معرفی متخصص",
  description: "سرکار خانم فخیمی، اپتومتریست؛ سوابق کاری، مدارک و شماره نظام پزشکی. رزرو آنلاین نوبت با ویزیت رایگان.",
};

function SampleChip() {
  return <span className="rounded-full border border-dashed border-ember/60 px-2 py-0.5 text-[10px] text-ember">نمونه</span>;
}

export default function AboutPage() {
  return (
    <>
      <PageHero kicker="THE SPECIALIST" title={<>{SPECIALIST.name}، <span className="prism-text">{SPECIALIST.title}</span></>} sub={SPECIALIST.bio} />

      <section className="mx-auto grid max-w-7xl gap-6 px-5 lg:grid-cols-[1fr_1.4fr]">
        <Reveal>
          <div className="h-full rounded-[2.5rem] border border-line bg-panel p-8 sm:p-10">
            <div className="grid size-20 place-items-center rounded-3xl bg-gradient-to-br from-olive to-sage">
              <Stethoscope className="size-10 text-fg" strokeWidth={1.4} />
            </div>
            <p className="mt-8 text-3xl font-black">{SPECIALIST.name}</p>
            <p className="mt-1 text-sage">{SPECIALIST.title}</p>
            <dl className="mt-8 space-y-4 border-t border-canvas/15 pt-6 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-mute">شماره نظام پزشکی</dt>
                <dd className="flex items-center gap-2 font-black">
                  <span dir="ltr">{SPECIALIST.medicalCouncilNo}</span>
                  {SPECIALIST.medicalCouncilSample && <SampleChip />}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-mute">هزینه‌ی ویزیت</dt>
                <dd className="font-black text-sage">رایگان</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-mute">هزینه‌ی رزرو آنلاین</dt>
                <dd className="font-black">{toman(BOOKING.fee)}</dd>
              </div>
            </dl>
            <Link href="/booking" className="mt-8 block rounded-2xl bg-fg py-4 text-center font-black text-canvas">
              رزرو نوبت
            </Link>
          </div>
        </Reveal>

        <div className="space-y-6">
          <Reveal>
            <div className="rounded-[2.5rem] border border-line bg-panel p-8">
              <p className="mb-6 flex items-center gap-2 text-lg font-black"><Briefcase className="size-5 text-olive" /> سوابق کاری</p>
              <ol className="space-y-5 border-r-2 border-olive/25 pr-5">
                {SPECIALIST.history.map((h, i) => (
                  <li key={i} className="relative">
                    <span className="absolute -right-[27px] top-1.5 size-3 rounded-full border-2 border-canvas bg-olive" />
                    <p className="flex flex-wrap items-center gap-2 font-bold">{h.title} {h.sample && <SampleChip />}</p>
                    <p className="text-sm text-mute">{[h.years, h.place].filter(Boolean).join(" · ")}</p>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="rounded-[2.5rem] border border-line bg-panel p-8">
              <p className="mb-6 flex items-center gap-2 text-lg font-black"><Award className="size-5 text-olive" /> مدارک و گواهی‌ها</p>
              <ul className="grid gap-3 sm:grid-cols-2">
                {SPECIALIST.credentials.map((c, i) => (
                  <li key={i} className="flex items-center gap-3 rounded-2xl bg-canvas p-4 text-sm font-bold">
                    <BadgeCheck className="size-5 shrink-0 text-olive" /> {c.title} {c.sample && <SampleChip />}
                  </li>
                ))}
              </ul>
              <p className="mt-5 flex items-center gap-2 text-xs text-mute">
                <Lock className="size-3.5" /> فقط عنوان مدارک نمایش داده می‌شود؛ فایل مدارک در پنل مدیریت و به‌صورت خصوصی نگهداری می‌شود.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-28">
        <SectionTitle kicker="ABOUT" title="درباره‌ی مجموعه" />
        <div className="grid gap-6 text-lg leading-9 text-fg/85 md:grid-cols-2">
          <p>
            عینک ساهور یک مجموعه‌ی تخصصی در زمینه‌ی بینایی‌سنجی، عینک طبی و آفتابی، عدسی و لنز در مشهد است. هر فریمی که در
            گالری می‌بینید، پیش از رسیدن به ویترین از فیلتر کیفیت مجموعه عبور کرده است.
          </p>
          <p className="text-mute">
            فرایند ما با معاینه‌ی دقیق شروع می‌شود، با مشاوره‌ی فریم متناسب با فرم صورت ادامه پیدا می‌کند و با تنظیم نهایی روی
            صورت شما تمام می‌شود.
          </p>
        </div>
      </section>
    </>
  );
}
