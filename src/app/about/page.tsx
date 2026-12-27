import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft, Clock3, Eye, Glasses, MapPin, SlidersHorizontal, Stethoscope } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { BaladLogo, NeshanLogo } from "@/components/ui/MapBrandIcons";
import interior from "@/components/ui/interior.module.css";
import { SPECIALIST } from "@/lib/content";
import { catalog } from "@/lib/database";
import { siteInfo } from "@/lib/catalog";
import styles from "./about.module.css";

export const metadata: Metadata = {
  title: "دربارهٔ عینک ساهور",
  description: "با عینک ساهور مشهد، سرکار خانم فخیمی و مسیر معاینه، انتخاب عدسی و تنظیم فریم آشنا شوید.",
};

const journey = [
  {
    icon: Glasses,
    title: "تنوع محصولات",
    text: "انواع فریم طبی، عینک آفتابی، عدسی و لنز برای بانوان، آقایان و کودکان.",
  },
  { icon: Eye, title: "راهنمایی تخصصی", text: "کمک به انتخاب فریم و عدسی بر اساس فرم صورت، نیاز و نوع استفاده." },
  {
    icon: SlidersHorizontal,
    title: "تجربه خرید مطمئن",
    text: "ارائه اطلاعات دقیق، پاسخ‌گویی مناسب و توجه به راحتی و کیفیت محصول.",
  },
];

export default function AboutPage() {
  const data = catalog(),
    SITE = siteInfo(data),
    { about } = data;
  const history = SPECIALIST.history.filter((item) => !item.sample);
  const credentials = SPECIALIST.credentials.filter((item) => !item.sample);

  return (
    <div className={interior.page}>
      <div className={interior.shell}>
        <section
          className={`${interior.splitHero} ${interior.wideHero} ${styles.aboutHero}`}
          aria-labelledby="about-title"
        >
          <div className={interior.heroCopy}>
            <p className={interior.context}>گالری عینک و بینایی‌سنجی</p>
            <h1 id="about-title" className={interior.heroTitle}>
              درباره عینک <span>ساهور مشهد</span>
            </h1>
            <p className={interior.heroLead}>{about.intro}</p>
            <div className={interior.heroLinks}>
              <Link href="/booking" className={interior.primary}>
                رزرو نوبت <ArrowUpLeft size={17} aria-hidden="true" />
              </Link>
              <Link href="#sahour-specialist" className={interior.secondary}>
                معرفی متخصص
              </Link>
            </div>
          </div>
          <div className={`${interior.heroArt} ${styles.aboutArt}`}>
            <Image
              src="/images/hero/frame-guide.webp"
              fill
              sizes="(max-width: 720px) 100vw, 56vw"
              alt="دو فریم فلزی گرد و سبز زیتونی روی سنگ روشن"
              preload
            />
          </div>
        </section>

        <section className={styles.story}>
          <div className={styles.detail}>
            <Image
              src="/images/stone-frame-parts.webp"
              alt="اجزای سازندهٔ یک فریم عینک"
              fill
              sizes="(max-width: 720px) 92vw, 520px"
            />
          </div>
          <div>
            <h2>داستان عینک ساهور مشهد</h2>
            <p>{about.story}</p>
            <Link href="/gallery">
              تماشای گالری <ArrowUpLeft size={18} aria-hidden="true" />
            </Link>
          </div>
        </section>
        <section className={styles.approach} aria-labelledby="approach-title">
          <Reveal y={20}>
            <h2 id="approach-title">چرا عینک ساهور مشهد؟</h2>
          </Reveal>
          <ol className={styles.journey}>
            {journey.map(({ icon: Icon, title, text }, index) => (
              <li key={title}>
                <Reveal className={styles.milestone} delay={index * 0.08} y={22}>
                  <span className={styles.number} aria-hidden="true">
                    {(index + 1).toLocaleString("fa-IR", { minimumIntegerDigits: 2 })}
                  </span>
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
                <ul>
                  {history.map((item, index) => (
                    <li key={index}>{[item.title, item.years, item.place].filter(Boolean).join(" · ")}</li>
                  ))}
                </ul>
              </div>
            )}
            {credentials.length > 0 && (
              <div className={styles.credentials}>
                <h3>مدارک و گواهی‌ها</h3>
                <ul>
                  {credentials.map((item, index) => (
                    <li key={index}>{item.title}</li>
                  ))}
                </ul>
              </div>
            )}
          </Reveal>
          <Reveal className={styles.visit} delay={0.12} y={18}>
            <h3>محصولات و خدمات ما</h3>
            <ul>
              {about.range.split("\n").map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
            <Link href="/shop" className={interior.primary}>
              مشاهده محصولات <ArrowUpLeft size={16} />
            </Link>
          </Reveal>
        </section>

        <Reveal className={styles.contact} y={24}>
          <div>
            <h2>برای انتخاب عینک مناسب نیاز به راهنمایی دارید؟</h2>
            <p>{about.advice}</p>
            <p>
              <MapPin size={16} aria-hidden="true" /> {SITE.address}
            </p>
            <p>
              <Clock3 size={16} aria-hidden="true" /> {SITE.hours} · {SITE.closed} تعطیل
            </p>
            <p>
              <a href={SITE.phoneHref}>
                تماس مستقیم <bdi>{SITE.phone}</bdi>
              </a>{" "}
              ·{" "}
              <a href={SITE.whatsapp}>
                موبایل و واتساپ <bdi>{SITE.mobile}</bdi>
              </a>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a href={SITE.neshan} target="_blank" rel="noopener noreferrer" className={interior.secondary}>
              <NeshanLogo className="size-4.5" />
              مسیریابی نشان <ArrowUpLeft size={16} aria-hidden="true" />
            </a>
            <a href={SITE.balad} target="_blank" rel="noopener noreferrer" className={interior.secondary}>
              <BaladLogo className="size-4.5" />
              مسیریابی بلد <ArrowUpLeft size={16} aria-hidden="true" />
            </a>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
