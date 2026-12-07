import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft, BadgeCheck, Clock3, Eye, Glasses, MapPin, SlidersHorizontal, Stethoscope } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import interior from "@/components/ui/interior.module.css";
import surface from "@/components/ui/light-reflection.module.css";
import { BOOKING, SPECIALIST } from "@/lib/content";
import { SITE, toman } from "@/lib/format";
import styles from "./about.module.css";

export const metadata: Metadata = {
  title: "دربارهٔ عینک ساهور",
  description: "با عینک ساهور مشهد، سرکار خانم فخیمی و مسیر معاینه، انتخاب عدسی و تنظیم فریم آشنا شوید.",
};

const journey = [
  { icon: Eye, title: "سنجش بینایی", text: "دید دور و نزدیک و نیازهای روزمرهٔ شما را بررسی می‌کنیم." },
  { icon: Glasses, title: "انتخاب عدسی و فریم", text: "براساس نسخه، فرم صورت و کاربرد عینک، گزینه‌ها را با هم بررسی می‌کنیم." },
  { icon: SlidersHorizontal, title: "تنظیم روی صورت", text: "پس از انتخاب، فریم را برای استفادهٔ راحت‌تر روی صورت تنظیم می‌کنیم." },
];

export default function AboutPage() {
  const history = SPECIALIST.history.filter((item) => !item.sample);
  const credentials = SPECIALIST.credentials.filter((item) => !item.sample);

  return (
    <div className={interior.page}>
      <div className={interior.shell}>
        <section className={`${interior.splitHero} ${styles.aboutHero}`} aria-labelledby="about-title">
          <div className={interior.heroCopy}>
            <p className={interior.context}>دربارهٔ عینک ساهور · مشهد</p>
            <h1 id="about-title" className={interior.heroTitle}>از معاینه <span>تا انتخاب فریم</span></h1>
            <p className={interior.heroLead}>در ساهور، بینایی‌سنجی، انتخاب عدسی و تنظیم عینک را در یک مراجعه دنبال می‌کنید.</p>
            <div className={interior.heroLinks}>
              <Link href="/booking" className={interior.primary}>رزرو نوبت <ArrowUpLeft size={17} aria-hidden="true" /></Link>
              <Link href="#sahour-specialist" className={interior.secondary}>معرفی متخصص</Link>
            </div>
          </div>
          <div className={`${interior.heroArt} ${styles.aboutArt}`}>
            <span className={`${surface.reflection} ${surface.entrance}`} aria-hidden="true" />
            <Image src="/images/stone-frame-parts.webp" fill sizes="(max-width: 720px) 92vw, 690px" alt="اجزای فریم، دسته‌ها و عدسی عینک" preload />
          </div>
        </section>

        <section className={styles.approach} aria-labelledby="approach-title">
          <Reveal y={20}><h2 id="approach-title">در یک مراجعه چه می‌گذرد؟</h2></Reveal>
          <ol className={styles.journey}>
            {journey.map(({ icon: Icon, title, text }, index) => (
              <li key={title}>
                <Reveal className={styles.milestone} delay={index * 0.08} y={22}>
                  <Icon size={26} strokeWidth={1.65} aria-hidden="true" />
                  <h3>{title}</h3>
                  <p>{text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </section>

        <section id="sahour-specialist" className={styles.specialist} aria-labelledby="specialist-title">
          <Reveal className={styles.specialistStory} y={23}>
            <Stethoscope size={27} strokeWidth={1.6} aria-hidden="true" />
            <h2 id="specialist-title">{SPECIALIST.name}</h2>
            <p className={styles.specialistRole}>{SPECIALIST.title}</p>
            <p>{SPECIALIST.bio}</p>
            {history.length > 0 && (
              <div className={styles.credentials}>
                <h3>سوابق کاری</h3>
                <ul>{history.map((item, index) => <li key={index}>{[item.title, item.years, item.place].filter(Boolean).join(" · ")}</li>)}</ul>
              </div>
            )}
            {credentials.length > 0 && (
              <div className={styles.credentials}>
                <h3>مدارک و گواهی‌ها</h3>
                <ul>{credentials.map((item, index) => <li key={index}>{item.title}</li>)}</ul>
              </div>
            )}
          </Reveal>
          <Reveal className={styles.visit} delay={0.12} y={18}>
            <h3>مراجعه به ساهور</h3>
            <dl>
              {!SPECIALIST.medicalCouncilSample && <div><dt>شمارهٔ نظام پزشکی</dt><dd><bdi>{SPECIALIST.medicalCouncilNo}</bdi></dd></div>}
              <div><dt>ویزیت</dt><dd>رایگان</dd></div>
              <div><dt>هزینهٔ رزرو</dt><dd>{toman(BOOKING.fee)}</dd></div>
            </dl>
            {SPECIALIST.medicalCouncilSample && <p className={styles.pending}><BadgeCheck size={16} aria-hidden="true" /> شمارهٔ نظام پزشکی پس از تأیید درج می‌شود.</p>}
            <Link href="/booking" className={interior.primary}>انتخاب زمان مراجعه <ArrowUpLeft size={16} aria-hidden="true" /></Link>
          </Reveal>
        </section>

        <Reveal className={styles.contact} y={24}>
          <div>
            <h2>عینک ساهور در مشهد</h2>
            <p><MapPin size={16} aria-hidden="true" /> {SITE.address}</p>
            <p><Clock3 size={16} aria-hidden="true" /> {SITE.hours}</p>
          </div>
          <a href={SITE.neshan} className={interior.secondary}>مسیریابی <ArrowUpLeft size={16} aria-hidden="true" /></a>
        </Reveal>
      </div>
    </div>
  );
}
