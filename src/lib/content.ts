/**
 * Everything on this page is what the admin panel will manage (see the
 * proposal's admin section). Until the backend exists it lives here, in one
 * place, with the same shape the database tables will have.
 *
 * Entries marked `sample: true` are placeholders and must be replaced with
 * the client's real data before launch.
 */
import type { GlassesConfig } from "./options";

/* ------------------------------------------------------------------ */
/* booking settings                                                    */
/* ------------------------------------------------------------------ */

export const BOOKING = {
  /** reservation fee paid online (Toman) — NOT the project price */
  fee: 150_000,
  /** shown as "free" on the site */
  visitPrice: 0,
  /** a reschedule is allowed until this many hours before the appointment, on the same day */
  rescheduleCutoffHours: 2,
  maxReschedules: 2,
  /** an unpaid slot is held this long, then released */
  holdMinutes: 15,
  /** reminder SMS, hours before the appointment */
  reminders: [24, 2],
  daysAhead: 14,
  closedWeekdays: [5], // Friday (JS: 0 = Sunday … 5 = Friday)
  slots: {
    morning: ["09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30"],
    evening: ["17:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30"],
  },
  policy:
    "هزینه‌ی رزرو برای قطعی شدن نوبت دریافت می‌شود. جابجایی نوبت تا ۲ ساعت پیش از زمان نوبت و حداکثر ۲ بار ممکن است. شرایط لغو و استرداد پس از تأیید مجموعه اعلام می‌شود.",
};

export const SERVICES = [
  { id: "exam", title: "معاینه‌ی کامل چشم و تعیین نمره", desc: "سنجش دید دور و نزدیک، آستیگمات و بررسی سلامت عمومی چشم.", minutes: 30 },
  { id: "kids", title: "بینایی‌سنجی کودکان", desc: "تشخیص زودهنگام تنبلی چشم و انحراف، در فضایی آرام و کودکانه.", minutes: 30 },
  { id: "lens", title: "مشاوره‌ی عدسی و لنز تماسی", desc: "انتخاب عدسی متناسب با نسخه و سبک زندگی؛ آموزش استفاده از لنز.", minutes: 20 },
  { id: "frame", title: "مشاوره‌ی فریم و فرم صورت", desc: "انتخاب فریم بر اساس فرم صورت، رنگ پوست و نیاز بینایی.", minutes: 20 },
  { id: "screen", title: "ارزیابی خستگی دیجیتال", desc: "برای کسانی که ساعت‌ها با نمایشگر کار می‌کنند؛ همراه با توصیه‌ی بلوکنترل.", minutes: 20 },
] as const;

export type ServiceId = (typeof SERVICES)[number]["id"];

/** booking lifecycle — mirrors the proposal */
export const BOOKING_STATUS = {
  pending_payment: { fa: "در انتظار پرداخت", tone: "warn" },
  paid: { fa: "پرداخت‌شده", tone: "info" },
  confirmed: { fa: "تأییدشده", tone: "good" },
  rescheduled: { fa: "جابجاشده", tone: "info" },
  cancelled: { fa: "لغوشده", tone: "bad" },
  done: { fa: "انجام‌شده", tone: "good" },
  no_show: { fa: "عدم حضور", tone: "bad" },
} as const;

export type BookingStatus = keyof typeof BOOKING_STATUS;

/** editable SMS templates (Melli Payamak) — variables in {braces} */
export const SMS_TEMPLATES = {
  created: "{name} عزیز، نوبت شما برای {date} ساعت {time} ثبت شد. کد پیگیری: {code}",
  confirmed: "نوبت {date} ساعت {time} تأیید شد. منتظر دیدارتان هستیم.",
  rescheduled: "نوبت شما به {date} ساعت {time} منتقل شد. کد پیگیری: {code}",
  reminder: "یادآوری: نوبت شما {date} ساعت {time} است.",
  cancelled: "نوبت {date} ساعت {time} لغو شد.",
};

/* ------------------------------------------------------------------ */
/* specialist profile                                                  */
/* ------------------------------------------------------------------ */

export const SPECIALIST = {
  name: "سرکار خانم فخیمی",
  title: "اپتومتریست",
  /** public; replace with the real number */
  medicalCouncilNo: "—",
  medicalCouncilSample: true,
  bio: "ارزیابی دقیق بینایی، تجویز عدسی و انتخاب فریم متناسب با فرم صورت، زیر نظر یک متخصص و با حوصله.",
  history: [
    { years: "—", title: "سابقه‌ی کاری نمونه — با اطلاعات واقعی جایگزین شود", place: "", sample: true },
    { years: "—", title: "سابقه‌ی کاری نمونه — با اطلاعات واقعی جایگزین شود", place: "", sample: true },
  ],
  /** only titles are public; the scanned files stay in the admin panel */
  credentials: [
    { title: "عنوان مدرک تحصیلی — نمونه", sample: true },
    { title: "عنوان گواهی تخصصی — نمونه", sample: true },
  ],
};

/* ------------------------------------------------------------------ */
/* insurances (display only — no inquiry or share calculation)         */
/* ------------------------------------------------------------------ */

export const INSURANCES = [
  { name: "تأمین اجتماعی", sample: false },
  { name: "بیمه سلامت", sample: true },
  { name: "نیروهای مسلح", sample: true },
  { name: "بیمه‌های تکمیلی", sample: true },
];

/* ------------------------------------------------------------------ */
/* floating contact button                                             */
/* ------------------------------------------------------------------ */

export const CONTACT_BUTTON = {
  enabled: true,
  channels: ["phone", "whatsapp", "bale"] as const,
};

/* ------------------------------------------------------------------ */
/* hero banners (slider)                                               */
/* ------------------------------------------------------------------ */

export interface Banner {
  id: string;
  kicker: string;
  title: string;
  accent: string;
  text: string;
  cta: { label: string; href: string };
  cta2?: { label: string; href: string };
  visual: "eye" | "glasses3d" | "sunscreen";
}

export const BANNERS: Banner[] = [
  {
    id: "booking",
    kicker: "رزرو آنلاین نوبت",
    title: "معاینه‌ی چشم،",
    accent: "ویزیت رایگان",
    text: "نوبت‌تان را آنلاین بگیرید؛ فقط هزینه‌ی رزرو پرداخت می‌شود و تا همان روز می‌توانید زمان را جابجا کنید.",
    cta: { label: "رزرو نوبت", href: "/booking" },
    cta2: { label: "خدمات", href: "/services" },
    visual: "eye",
  },
  {
    id: "eyewear",
    kicker: "کلکسیون عینک",
    title: "فریمی که",
    accent: "به صورت شما می‌آید",
    text: "عینک طبی، آفتابی، کودک و بلوکنترل — سه‌بعدی ببینید، بچرخانید و انتخاب کنید.",
    cta: { label: "فروشگاه", href: "/shop" },
    cta2: { label: "طراحی سه‌بعدی", href: "/configurator" },
    visual: "glasses3d",
  },
  {
    id: "skincare",
    kicker: "مراقبت روزانه",
    title: "ضد آفتاب",
    accent: "بلوکنترل",
    text: "محافظت در برابر UV و نور آبی نمایشگرها؛ با فیلتر نوع پوست، محصول مناسب خودتان را پیدا کنید.",
    cta: { label: "مشاهده‌ی محصولات", href: "/shop?cat=skincare" },
    visual: "sunscreen",
  },
];

/* ------------------------------------------------------------------ */
/* gallery                                                              */
/* ------------------------------------------------------------------ */

export const ALBUMS = [
  { id: "clinic", fa: "کارگاه و عدسی" },
  { id: "frames", fa: "فریم‌ها" },
  { id: "sun", fa: "عینک آفتابی" },
  { id: "kids", fa: "کودکان" },
  { id: "before-after", fa: "قبل و بعد" },
] as const;

export type AlbumId = (typeof ALBUMS)[number]["id"];

export interface GalleryItem {
  id: string;
  album: AlbumId;
  title: string;
  alt: string;
  photo: string;
  look?: GlassesConfig;
  tone: string;
  ratio: "square" | "tall" | "wide";
  consent?: boolean;
}

const photos: [AlbumId,string,string][] = [
 ["sun","فرم‌های جسورانه","studio/sunglasses-sculpted.jpg"],
 ["frames","ظرافت تیتانیوم","studio/optical-titanium.jpg"],
 ["kids","اولین عینک","hero/kids.webp"],
 ["frames","استات لاک‌پشتی","studio/optical-tortoise.jpg"],
 ["sun","خلبانی کلاسیک","studio/sunglasses-aviator.jpg"],
 ["clinic","نگاهی به جزئیات ساخت","home-2/atelier-exploded.webp"],
 ["frames","انتخاب فرم صورت","hero/frame-guide.webp"],
 ["clinic","عدسی و لنز","hero/contact-lens.webp"],
 ["sun","استایل روزمره","studio/lookbook-editorial.jpg"],
];
export const GALLERY: GalleryItem[] = photos.map(([album,title,file],i)=>({
 id:'g'+i,album,title,alt:title,photo:'/images/'+file,tone:'#e9ede6',ratio:'wide'
}));
