import type { Catalog, Ticket } from "./catalog";

export type AdminSection =
  | "home"
  | "orders"
  | "bookings"
  | "products"
  | "services"
  | "prices"
  | "gallery"
  | "posts"
  | "about"
  | "contact"
  | "history";

export interface AdminNavGroup {
  id: string;
  label: string;
  items: readonly AdminSection[];
}

export const ADMIN_NAV_GROUPS: readonly AdminNavGroup[] = [
  {
    id: "operations",
    label: "عملیات روزانه",
    items: ["home", "orders", "bookings"],
  },
  {
    id: "content",
    label: "فروشگاه و محتوا",
    items: ["products", "services", "prices", "gallery", "posts"],
  },
  {
    id: "system",
    label: "تنظیمات و تاریخچه",
    items: ["about", "contact", "history"],
  },
] as const;

export const ADMIN_SECTION_META: Record<
  AdminSection,
  { label: string; subtitle: string }
> = {
  home: {
    label: "نمای کلی",
    subtitle: "خلاصهٔ سفارش‌ها، نوبت‌های معاینه و وضعیت کاتالوگ ساهور",
  },
  orders: {
    label: "سفارش‌ها",
    subtitle: "پیگیری درخواست‌های خرید ثبت‌شده در فروشگاه و هماهنگی ارسال",
  },
  bookings: {
    label: "نوبت‌ها",
    subtitle: "مدیریت زمان‌های رزروشدهٔ بینایی‌سنجی و مشاورهٔ حضوری",
  },
  products: {
    label: "محصولات",
    subtitle: "ویرایش قیمت، موجودی، مشخصات فنی و افزودن مدل‌های جدید",
  },
  services: {
    label: "خدمات",
    subtitle: "تنظیم عناوین، توضیحات و مدت زمان خدمات کلینیک بینایی‌سنجی",
  },
  prices: {
    label: "قیمت ساخت عینک",
    subtitle: "تعرفهٔ پایهٔ هر فرم فریم در بخش طراح سه‌بعدی (به تومان)",
  },
  gallery: {
    label: "آلبوم تصاویر",
    subtitle: "مدیریت و بارگذاری عکس‌های گالری و نمونه‌کارهای ساهور",
  },
  posts: {
    label: "مجله",
    subtitle: "ویرایش و انتشار مقالات راهنمای انتخاب فریم و مراقبت چشم",
  },
  about: {
    label: "درباره ما",
    subtitle: "داستان برند، معرفی تخصص و متن راهنمای تماس گالری",
  },
  contact: {
    label: "اطلاعات تماس",
    subtitle: "نشانی گالری، شماره‌های تماس، ساعت کاری و شبکه‌های اجتماعی",
  },
  history: {
    label: "تاریخچه محتوا",
    subtitle: "مشاهدهٔ نسخه‌های ذخیره‌شده و بازگردانی امن به وضعیت‌های قبلی",
  },
};

export interface AdminStats {
  newOrders: number;
  totalOrders: number;
  newBookings: number;
  totalBookings: number;
  totalProducts: number;
  outOfStockProducts: number;
  publishedGallery: number;
}

export function computeAdminStats(
  tickets: readonly Ticket[],
  catalog: Pick<Catalog, "products" | "gallery">,
): AdminStats {
  const orders = tickets.filter((t) => t.kind === "orders");
  const bookings = tickets.filter((t) => t.kind === "bookings");

  return {
    newOrders: orders.filter((t) => t.status === "جدید").length,
    totalOrders: orders.length,
    newBookings: bookings.filter((t) => t.status === "جدید").length,
    totalBookings: bookings.length,
    totalProducts: catalog.products.length,
    outOfStockProducts: catalog.products.filter((p) => !p.inStock).length,
    publishedGallery: catalog.gallery.length,
  };
}

export type StatusTone = "emerald" | "amber" | "rose" | "neutral";

export function getStatusTone(status: string): StatusTone {
  const normalized = status.trim();
  if (
    normalized === "جدید" ||
    normalized === "در انتظار" ||
    normalized === "در حال بررسی"
  ) {
    return "amber";
  }
  if (
    normalized === "انجام شد" ||
    normalized === "تحویل شد" ||
    normalized === "تایید شد" ||
    normalized === "تأیید شد" ||
    normalized === "موجود"
  ) {
    return "emerald";
  }
  if (normalized === "لغو شد" || normalized === "ناموجود") {
    return "rose";
  }
  return "neutral";
}

export function filterDeskRows<T extends Record<string, unknown>>(
  rows: readonly T[],
  query: string,
  statusFilter: string,
): Array<{ row: T; index: number }> {
  const needle = query.trim().toLowerCase();
  const status = statusFilter.trim();

  return rows
    .map((row, index) => ({ row, index }))
    .filter(({ row }) => {
      if (status && String(row.status ?? "") !== status) return false;
      if (!needle) return true;
      return JSON.stringify(row).toLowerCase().includes(needle);
    });
}
