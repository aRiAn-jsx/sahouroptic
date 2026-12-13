import { PRODUCTS } from "./products";
import { POSTS } from "./posts";
import { SERVICES, GALLERY } from "./content";
import { SITE } from "./format";
import { SHAPE_PRICE } from "./options";
export const defaults = {
  products: PRODUCTS,
  posts: POSTS,
  gallery: GALLERY,
  services: SERVICES.map((s) => ({ ...s })),
  prices: SHAPE_PRICE,
  contact: {
    address: SITE.address,
    hours: SITE.hours,
    closed: SITE.closed,
    phone: "05138458101",
    mobile: "09173878830",
    instagram: SITE.instagram,
    bale: SITE.bale,
  },
  about: {
    intro:
      "عینک ساهور مشهد مجموعه‌ای تخصصی در زمینه عینک طبی، عینک آفتابی، عدسی و لنز است. هدف ما ارائه محصولات باکیفیت و راهنمایی دقیق برای انتخاب عینک متناسب با نیاز و سبک شماست.",
    story:
      "انتخاب عینک مناسب فقط به ظاهر فریم محدود نمی‌شود. یک فریم خوب باید با فرم صورت، نوع استفاده، نیاز بینایی و سبک زندگی فرد هماهنگ باشد. در عینک ساهور مشهد تلاش می‌کنیم با ارائه توضیحات شفاف، محصولات متنوع و مشاوره مناسب، تجربه‌ای مطمئن و راحت برای مشتریان ایجاد کنیم.",
    range:
      "عینک طبی زنانه و مردانه\nعینک طبی مخصوص کودکان\nعینک آفتابی در مدل‌های مختلف\nانواع عدسی طبی و تخصصی\nلنز طبی و لنز رنگی\nراهنمای انتخاب فریم مناسب\nمشاوره انتخاب عدسی\nفروش اینترنتی محصولات",
    advice:
      "برای مشاوره، اطلاع از موجودی محصولات یا هماهنگی مراجعه حضوری با ما در ارتباط باشید.",
  },
};
export type Catalog = typeof defaults;
export function siteInfo({ contact: c }: Catalog) {
  return {
    ...SITE,
    ...c,
    phoneHref: "tel:" + c.phone,
    mobileHref: "tel:" + c.mobile,
    whatsapp: "https://wa.me/98" + c.mobile.slice(1),
  };
}
export const statuses = {
  orders: ["جدید", "در حال آماده‌سازی", "ارسال شد", "تحویل شد", "لغو شد"],
  bookings: ["جدید", "پیگیری شد", "مراجعه کرد", "لغو شد"],
};
export type Ticket = {
  id: string;
  kind: keyof typeof statuses;
  name: string;
  phone: string;
  details: string;
  status: string;
  slot: string | null;
  created: number;
  note: string;
};
