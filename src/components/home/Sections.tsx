import Link from "next/link";
import {
  ArrowUpLeft,
  Baby,
  BadgeCheck,
  Brain,
  CalendarCheck2,
  CalendarClock,
  CreditCard,
  Hand,
  MapPin,
  Phone,
  Repeat2,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Stethoscope,
  Truck,
  Tv,
} from "lucide-react";
import { Reveal, SectionTitle } from "../ui/Reveal";
import { GlassesSVG } from "../GlassesSVG";
import { ProductThumb } from "../shop/ProductThumb";
import { CATEGORIES, PRODUCTS, type CategoryId } from "@/lib/products";
import { SITE, toman } from "@/lib/format";
import { BOOKING, GALLERY, INSURANCES, SERVICES, SPECIALIST } from "@/lib/content";
import type { GlassesConfig } from "@/lib/options";

const BRANDS = [
  "Ray-Ban",
  "Lindberg",
  "Oliver Peoples",
  "Moscot",
  "Tom Ford",
  "Persol",
  "Silhouette",
  "Cartier",
  "Oakley",
  "Prada",
  "Maui Jim",
  "Gucci",
  "Saint Laurent",
  "ZEISS",
  "GUNNAR",
  "NanoVista",
];

export function BrandMarquee() {
  return (
    <section className="relative mt-10 overflow-hidden border-y border-line py-6" aria-label="برندها">
      <div className="flex w-max animate-marquee gap-16">
        {[...BRANDS, ...BRANDS].map((b, i) => (
          <span key={i} className="font-latin whitespace-nowrap text-xl font-black text-fg/20">
            {b}
          </span>
        ))}
      </div>
    </section>
  );
}

/** the booking rules at a glance, right under the hero */
export function BookingStrip() {
  const items = [
    { icon: Stethoscope, t: "ویزیت رایگان", d: `معاینه توسط ${SPECIALIST.name}` },
    { icon: CreditCard, t: `هزینه‌ی رزرو ${toman(BOOKING.fee)}`, d: "پرداخت آنلاین برای قطعی شدن نوبت" },
    { icon: Repeat2, t: "جابجایی تا همان روز", d: `تا ${BOOKING.rescheduleCutoffHours.toLocaleString("fa-IR")} ساعت پیش از نوبت` },
    { icon: CalendarCheck2, t: "یادآوری پیامکی", d: "پیامک ثبت، تأیید و یادآوری نوبت" },
  ];
  return (
    <section className="mx-auto max-w-7xl px-5 pt-8">
      <div className="grid gap-3 rounded-[2rem] border border-line bg-canvas p-3 shadow-sm sm:grid-cols-2 lg:grid-cols-[repeat(4,1fr)_auto]">
        {items.map((it) => (
          <div key={it.t} className="flex items-center gap-3 rounded-2xl p-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-olive/12 text-olive">
              <it.icon className="size-5" strokeWidth={1.6} />
            </span>
            <div>
              <p className="text-sm font-black">{it.t}</p>
              <p className="text-xs text-mute">{it.d}</p>
            </div>
          </div>
        ))}
        <Link href="/booking" className="prism-bg grid place-items-center rounded-2xl px-7 py-4 font-black shadow-md shadow-olive/20 transition hover:brightness-105">
          رزرو نوبت
        </Link>
      </div>
    </section>
  );
}

export function ServicesPreview() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-28">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <SectionTitle
          kicker="SERVICES"
          title={<>خدمات <span className="prism-text">بینایی‌سنجی</span></>}
          sub="همه‌ی خدمات با ویزیت رایگان؛ فقط هزینه‌ی رزرو آنلاین دریافت می‌شود."
        />
        <Link href="/services" className="mb-12 flex items-center gap-2 border-b border-line pb-1 text-sm font-bold">
          همه‌ی خدمات <ArrowUpLeft className="size-4" />
        </Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {SERVICES.map((s, i) => (
          <Reveal key={s.id} delay={i * 0.05}>
            <Link
              href={`/booking?service=${s.id}`}
              className="group flex h-full flex-col rounded-3xl border border-line bg-panel p-6 transition hover:-translate-y-1 hover:border-olive/40 hover:bg-canvas hover:shadow-xl hover:shadow-olive/10"
            >
              <span className="font-latin text-xs text-mute">0{i + 1}</span>
              <h3 className="mt-6 font-black leading-7">{s.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-7 text-mute">{s.desc}</p>
              <div className="mt-6 flex items-center justify-between text-xs">
                <span className="rounded-full bg-olive/12 px-2.5 py-1 font-bold text-iris">ویزیت رایگان</span>
                <span className="flex items-center gap-1 font-bold opacity-0 transition group-hover:opacity-100">
                  رزرو <ArrowUpLeft className="size-3.5" />
                </span>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function SpecialistIntro() {
  return (
    <section className="mx-auto max-w-7xl px-5">
      <div className="grid items-center gap-12 overflow-hidden rounded-[2.5rem] bg-fg p-8 text-canvas sm:p-14 lg:grid-cols-[1fr_1.2fr]">
        <Reveal className="relative mx-auto aspect-square w-full max-w-sm">
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-olive to-sage" />
          <div className="absolute inset-6 grid place-items-center rounded-full bg-fg/90">
            <Stethoscope className="size-24 text-sage" strokeWidth={1} />
          </div>
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-canvas px-5 py-2 text-sm font-black text-fg shadow-lg">
            شماره نظام پزشکی: <span dir="ltr">{SPECIALIST.medicalCouncilNo}</span>
          </div>
        </Reveal>
        <div>
          <p className="font-latin mb-4 text-xs text-sage">THE SPECIALIST</p>
          <h2 className="text-3xl font-black leading-tight sm:text-5xl">{SPECIALIST.name}</h2>
          <p className="mt-2 text-lg text-sage">{SPECIALIST.title}</p>
          <p className="mt-6 max-w-lg leading-8 text-canvas/75">{SPECIALIST.bio}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/about" className="rounded-full bg-canvas px-6 py-3.5 font-black text-fg transition hover:scale-[1.03]">
              سوابق و مدارک
            </Link>
            <Link href="/booking" className="rounded-full border border-canvas/25 px-6 py-3.5 font-bold transition hover:bg-canvas/10">
              رزرو نوبت با ویزیت رایگان
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

const CAT_LOOKS: Partial<Record<CategoryId, GlassesConfig>> = {
  sunglasses: { shape: "aviator", finish: "metal", frameColor: "#d4af6a", templeColor: "#d4af6a", lens: "mirror-gold" },
  optical: { shape: "round", finish: "tortoise", frameColor: "#7a4a1e", templeColor: "#7a4a1e", lens: "clear" },
  kids: { shape: "panto", finish: "glossy", frameColor: "#859163", templeColor: "#859163", lens: "clear" },
  "blue-control": { shape: "rectangle", finish: "crystal", frameColor: "#6b7a45", templeColor: "#6b7a45", lens: "blue" },
};

export function Categories() {
  const ids = Object.keys(CATEGORIES) as CategoryId[];
  const skincare = PRODUCTS.find((p) => p.category === "skincare")!;
  return (
    <section className="mx-auto max-w-7xl px-5 py-28">
      <SectionTitle
        kicker="THE SHOP"
        title={<>فروشگاه، با <span className="prism-text">قیمت‌های جدید</span></>}
        sub="عینک طبی و آفتابی، بلوکنترل، کودک و ضد آفتاب؛ با ضمانت اصالت."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {ids.map((id, i) => {
          const c = CATEGORIES[id];
          const look = CAT_LOOKS[id];
          return (
            <Reveal key={id} delay={i * 0.05} className={i < 2 ? "lg:col-span-3" : "lg:col-span-2"}>
              <Link
                href={`/shop?cat=${id}`}
                className="group relative flex h-64 flex-col justify-between overflow-hidden rounded-[2rem] border border-line bg-panel p-7 [perspective:900px]"
              >
                <div className="absolute -left-20 -top-20 size-72 rounded-full opacity-40 blur-3xl transition-opacity duration-700 group-hover:opacity-80" style={{ background: c.accent }} />
                <div className="relative">
                  <p className="font-latin text-[10px] text-mute">{c.en}</p>
                  <h3 className="mt-2 text-2xl font-black">{c.fa}</h3>
                  <p className="mt-2 max-w-[15rem] text-sm text-mute">{c.blurb}</p>
                </div>
                <div className="absolute bottom-6 left-6 w-[50%] transition-transform duration-700 ease-[var(--ease-lens)] [transform:rotateY(-18deg)_rotateX(8deg)] group-hover:[transform:rotateY(0deg)_rotateX(0deg)_scale(1.08)]">
                  {look ? (
                    <GlassesSVG config={look} className="w-full drop-shadow-[0_20px_25px_rgba(60,66,40,0.25)]" />
                  ) : id === "skincare" ? (
                    <ProductThumb product={skincare} />
                  ) : (
                    <div className="flex justify-end gap-3 text-olive/70">
                      <ShieldCheck className="size-12" strokeWidth={1.2} />
                      <BadgeCheck className="size-12" strokeWidth={1.2} />
                    </div>
                  )}
                </div>
                <span className="relative flex items-center gap-2 text-sm font-bold">
                  مشاهده محصولات
                  <ArrowUpLeft className="size-4 transition group-hover:-translate-x-1 group-hover:-translate-y-1" />
                </span>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

export function GalleryPreview() {
  const items = GALLERY.slice(0, 8);
  return (
    <section className="mx-auto max-w-7xl px-5 py-28">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <SectionTitle kicker="GALLERY" title={<>گالری <span className="prism-text">تصاویر</span></>} sub="نمونه‌کارها، فریم‌ها و فضای مجموعه — در آلبوم‌های جداگانه." />
        <Link href="/gallery" className="mb-12 flex items-center gap-2 border-b border-line pb-1 text-sm font-bold">
          ورود به گالری <ArrowUpLeft className="size-4" />
        </Link>
      </div>
      <div className="grid auto-rows-[160px] grid-cols-2 gap-3 md:grid-cols-4">
        {items.map((g, i) => (
          <Link
            key={g.id}
            href={`/gallery?album=${g.album}`}
            className={`group relative grid place-items-center overflow-hidden rounded-3xl ${i === 0 ? "col-span-2 row-span-2" : i === 3 ? "row-span-2" : ""}`}
            style={{ background: g.tone }}
            aria-label={g.alt}
          >
            {g.look && <GlassesSVG config={g.look} className="w-3/4 max-w-72 transition duration-700 group-hover:scale-110" />}
            <span className="absolute bottom-3 right-3 rounded-full bg-canvas/80 px-3 py-1 text-[11px] opacity-0 backdrop-blur transition group-hover:opacity-100">
              {g.title}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function Insurances() {
  return (
    <section className="mx-auto max-w-7xl px-5 pb-28">
      <div className="rounded-[2.5rem] border border-line bg-panel p-8 sm:p-12">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <p className="font-latin mb-4 text-xs text-mute">INSURANCE</p>
            <h2 className="text-3xl font-black">بیمه‌های طرف قرارداد</h2>
            <p className="mt-4 text-sm leading-7 text-mute">
              برای اطلاع از سهم بیمه و مدارک لازم، پیش از مراجعه با ما تماس بگیرید.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {INSURANCES.map((ins) => (
              <div key={ins.name} className="relative grid h-28 place-items-center rounded-2xl border border-line bg-canvas p-4 text-center">
                <ShieldCheck className="mb-1 size-7 text-olive" strokeWidth={1.4} />
                <p className="text-sm font-bold">{ins.name}</p>
                {ins.sample && <span className="absolute left-2 top-2 rounded-full border border-dashed border-ember/50 px-1.5 text-[9px] text-ember">نمونه</span>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function KidsSigns() {
  const signs = [
    { icon: Tv, t: "نزدیک شدن به تلویزیون" },
    { icon: Smartphone, t: "گرفتن موبایل نزدیک صورت" },
    { icon: Brain, t: "سردرد حین مطالعه" },
    { icon: Hand, t: "مالش مداوم چشم" },
  ];
  return (
    <section className="mx-auto max-w-7xl px-5">
      <div className="relative overflow-hidden rounded-[2.5rem] border border-line bg-gradient-to-bl from-sage/40 via-panel to-panel p-8 sm:p-14">
        <Baby className="absolute -bottom-10 -left-10 size-72 text-olive/10" strokeWidth={1} />
        <div className="relative grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:items-center">
          <div>
            <p className="font-latin mb-4 text-xs text-iris">KIDS VISION</p>
            <h2 className="text-3xl font-black leading-tight sm:text-4xl">اگر این نشانه‌ها را در فرزندتان می‌بینید…</h2>
            <p className="mt-5 leading-8 text-mute">
              بخش بزرگی از یادگیری کودک از راه چشم‌هاست. قبل از جدی شدن آسیب، نوبت بینایی‌سنجی کودک را رزرو کنید.
            </p>
            <Link href="/booking?service=kids" className="prism-bg mt-8 inline-flex items-center gap-2 rounded-full px-6 py-3.5 font-black">
              رزرو بینایی‌سنجی کودک <ArrowUpLeft className="size-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {signs.map((s, i) => (
              <Reveal key={s.t} delay={i * 0.08}>
                <div className="flex h-full flex-col gap-6 rounded-3xl border border-line bg-canvas/70 p-6">
                  <s.icon className="size-9 text-olive" strokeWidth={1.3} />
                  <p className="font-bold">{s.t}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function ConfiguratorTeaser() {
  const looks: GlassesConfig[] = [
    { shape: "cateye", finish: "crystal", frameColor: "#859163", templeColor: "#859163", lens: "rose" },
    { shape: "hexagon", finish: "metal", frameColor: "#c9ccd2", templeColor: "#c9ccd2", lens: "mirror-blue" },
    { shape: "panto", finish: "tortoise", frameColor: "#7a4a1e", templeColor: "#7a4a1e", lens: "green" },
  ];
  return (
    <section className="mx-auto max-w-7xl px-5 py-28">
      <Link href="/configurator" className="group prism-border relative block overflow-hidden rounded-[2.5rem] bg-panel p-8 sm:p-14">
        <div className="relative grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="font-latin mb-4 text-xs text-iris">3D CONFIGURATOR</p>
            <h2 className="text-4xl font-black leading-tight sm:text-5xl">
              عینکی که <span className="prism-text">فقط مال شماست</span>
            </h2>
            <p className="mt-6 max-w-md leading-8 text-mute">
              فرم، جنس، رنگ فریم و رنگ عدسی را انتخاب کنید و عینک را ۳۶۰ درجه بچرخانید.
            </p>
            <span className="mt-8 inline-flex items-center gap-3 rounded-full bg-fg px-7 py-4 font-black text-canvas transition group-hover:gap-5">
              شروع طراحی <ArrowUpLeft className="size-5" />
            </span>
          </div>
          <div className="relative h-72 [perspective:1200px] sm:h-80">
            {looks.map((l, i) => (
              <div
                key={i}
                className="absolute inset-x-0 top-1/2 mx-auto w-[74%]"
                style={{
                  transform: `translateY(${(i - 1) * 34 - 50}%) translateZ(${-i * 120}px) rotateX(${12 + i * 4}deg) rotateY(${-16 + i * 8}deg)`,
                  opacity: 1 - i * 0.22,
                  zIndex: 3 - i,
                }}
              >
                <GlassesSVG config={l} className="w-full drop-shadow-[0_30px_30px_rgba(60,66,40,0.25)]" />
              </div>
            ))}
          </div>
        </div>
      </Link>
    </section>
  );
}

export function Testimonials() {
  const items = [
    { n: "مریم رضایی", t: "معاینه خیلی دقیق و با حوصله انجام شد. عینکی که گرفتم از روز اول کاملاً راحت بود." },
    { n: "امیرحسین کریمی", t: "رزرو آنلاین خیلی راحت بود؛ یک بار هم نوبتم را جابجا کردم و پیامک تأیید سریع آمد." },
    { n: "نگار احمدی", t: "برای عینک بچه‌ام کلی صبر کردند و فریمی پیشنهاد دادند که واقعاً نشکن است." },
  ];
  return (
    <section className="border-y border-line bg-canvas-2 py-28">
      <div className="mx-auto max-w-7xl px-5">
        <SectionTitle kicker="REVIEWS" title="مراجعان از ما می‌گویند" center />
        <div className="grid gap-5 md:grid-cols-3">
          {items.map((it, i) => (
            <Reveal key={it.n} delay={i * 0.1}>
              <figure className="flex h-full flex-col rounded-3xl border border-line bg-canvas p-8">
                <div className="mb-6 text-sun">★★★★★</div>
                <blockquote className="flex-1 leading-8">«{it.t}»</blockquote>
                <figcaption className="mt-8 flex items-center gap-3">
                  <span className="prism-bg grid size-10 place-items-center rounded-full font-black">{it.n[0]}</span>
                  <span className="font-bold">{it.n}</span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function TrustStrip() {
  const items = [
    { icon: Truck, t: "ارسال به سراسر ایران", d: "پس از هماهنگی سفارش" },
    { icon: RotateCcw, t: "۷ روز ضمانت بازگشت", d: "طبق شرایط فروشگاه" },
    { icon: CalendarClock, t: "معاینه صبح و عصر", d: "شنبه تا پنجشنبه" },
    { icon: ShieldCheck, t: "ضمانت اصالت کالا", d: "از نمایندگی‌های رسمی" },
  ];
  return (
    <section className="mx-auto grid max-w-7xl gap-4 px-5 py-16 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((it) => (
        <div key={it.t} className="flex items-center gap-4 rounded-3xl border border-line p-5">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-olive/12">
            <it.icon className="size-5 text-olive" strokeWidth={1.5} />
          </span>
          <div>
            <p className="font-bold">{it.t}</p>
            <p className="text-xs text-mute">{it.d}</p>
          </div>
        </div>
      ))}
    </section>
  );
}

export function VisitUs() {
  return (
    <section className="mx-auto max-w-7xl px-5">
      <div className="relative grid overflow-hidden rounded-[2.5rem] border border-line bg-panel lg:grid-cols-2">
        <div className="p-8 sm:p-14">
          <p className="font-latin mb-4 text-xs text-iris">VISIT US</p>
          <h2 className="text-3xl font-black leading-tight sm:text-5xl">آدرس و ساعات کاری</h2>
          <div className="mt-8 space-y-3 text-sm">
            <p className="flex items-center gap-3"><MapPin className="size-4 text-olive" /> {SITE.address}</p>
            <p className="flex items-center gap-3"><CalendarClock className="size-4 text-olive" /> {SITE.hours}</p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={SITE.neshan} target="_blank" rel="noopener" className="rounded-full bg-fg px-6 py-3.5 font-black text-canvas">مسیریابی در نشان</a>
            <a href={SITE.mobileHref} className="flex items-center gap-2 rounded-full border border-line bg-canvas px-6 py-3.5 font-bold">
              <Phone className="size-4" /> <span dir="ltr">{SITE.mobile}</span>
            </a>
          </div>
        </div>
        <MapArt />
      </div>
    </section>
  );
}

/** stylised map — no third-party embeds needed */
function MapArt() {
  return (
    <a href={SITE.neshan} target="_blank" rel="noopener" className="group relative min-h-80 overflow-hidden bg-canvas-2" aria-label="نمایش موقعیت روی نقشه نشان">
      <svg viewBox="0 0 400 400" className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M20 0H0V20" fill="none" stroke="#859163" strokeOpacity="0.12" />
          </pattern>
        </defs>
        <rect width="400" height="400" fill="url(#grid)" />
        <path d="M-20 260 C80 230 160 300 420 200" stroke="#b8c290" strokeOpacity="0.8" strokeWidth="18" fill="none" />
        <path d="M120 -20 C140 120 180 220 160 420" stroke="#b8c290" strokeOpacity="0.6" strokeWidth="10" fill="none" />
        <path d="M260 -20 L300 420" stroke="#b8c290" strokeOpacity="0.45" strokeWidth="8" fill="none" />
        <text x="40" y="250" fill="#6c7160" fontSize="11" fontFamily="inherit">بلوار احمدآباد</text>
        <text x="172" y="60" fill="#6c7160" fontSize="10" fontFamily="inherit" transform="rotate(80 172 60)">خیابان محتشمی</text>
      </svg>
      <div className="absolute left-[44%] top-[52%]">
        <span className="absolute -inset-10 animate-ping rounded-full bg-olive/20" />
        <span className="prism-bg relative grid size-14 place-items-center rounded-full shadow-[0_0_40px_rgba(133,145,99,0.5)]">
          <MapPin className="size-6" />
        </span>
      </div>
      <span className="glass absolute bottom-5 right-5 rounded-full px-4 py-2 text-xs">باز کردن در نشان ↗</span>
    </a>
  );
}
