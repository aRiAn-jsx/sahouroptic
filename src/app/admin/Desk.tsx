"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowUpLeft,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  Glasses,
  History,
  Images,
  Info,
  LayoutDashboard,
  Lock,
  LogOut,
  Pencil,
  Phone,
  RefreshCw,
  RotateCcw,
  ScanEye,
  Search,
  Settings2,
  ShieldCheck,
  ShoppingBag,
  X,
} from "lucide-react";
import { statuses, type Catalog, type Ticket } from "@/lib/catalog";
import { faNum, toman } from "@/lib/format";
import { getProductCardPhoto } from "@/lib/productCard";
import {
  ADMIN_NAV_GROUPS,
  ADMIN_SECTION_META,
  computeAdminStats,
  filterDeskRows,
  getStatusTone,
  type AdminSection,
  type StatusTone,
} from "@/lib/adminDesk";
import { AdminEditorDialog, type EditState, type Row } from "./AdminEditorDialog";

type Data = {
  catalog: Catalog;
  version: number;
  tickets: Ticket[];
  history: { id: number; label: string; created: number }[];
};

const SECTION_ICONS: Record<AdminSection, typeof LayoutDashboard> = {
  home: LayoutDashboard,
  orders: ShoppingBag,
  bookings: CalendarDays,
  products: Glasses,
  services: ScanEye,
  prices: Settings2,
  gallery: Images,
  posts: BookOpen,
  about: Info,
  contact: Phone,
  history: History,
};

const TONE_STYLES: Record<StatusTone, string> = {
  emerald: "border-[#1f7a45]/20 bg-[#edf8f1] text-[#175e34]",
  amber: "border-[#b87314]/22 bg-[#fdf6e9] text-[#8f560b]",
  rose: "border-[#c43e3e]/20 bg-[#fdf1f1] text-[#9b2c2c]",
  neutral: "border-[#2d382e]/14 bg-[#f3f5f2] text-[#3f5146]",
};

function formatDate(t: number) {
  return new Date(t).toLocaleString("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function Desk() {
  const [data, setData] = useState<Data | null>(null);
  const [booting, setBooting] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ text: string; tone: "ok" | "err" } | null>(null);
  const [section, setSection] = useState<AdminSection>("home");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [confirmRestoreId, setConfirmRestoreId] = useState<number | null>(null);
  const [edit, setEdit] = useState<EditState | null>(null);
  const modal = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    fetch("/api/desk")
      .then((r) => (r.ok ? r.json() : null))
      .then((payload) => setData(payload))
      .catch(() => setNotice({ text: "ارتباط با سرور برقرار نشد.", tone: "err" }))
      .finally(() => setBooting(false));
  }, []);

  useEffect(() => {
    if (edit) modal.current?.showModal();
    else modal.current?.close();
  }, [edit]);

  async function send(payload?: Row) {
    setBusy(true);
    setNotice(null);
    try {
      const r = await fetch(
        "/api/desk",
        payload
          ? {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ version: data?.version, ...payload }),
            }
          : {},
      );
      const value = await r.json();
      if (!r.ok) {
        if (r.status === 401) {
          setEdit(null);
          setData(null);
        }
        setNotice({ text: value.error || "عملیات انجام نشد.", tone: "err" });
        return;
      }
      setEdit(null);
      setConfirmRestoreId(null);
      setData(value.catalog ? value : null);
      if (payload?.action !== "login" && payload?.action !== "logout") {
        setNotice({
          text: payload ? "تغییرات با موفقیت ذخیره شد." : "اطلاعات با موفقیت به‌روزرسانی شد.",
          tone: "ok",
        });
      }
    } catch {
      setNotice({ text: "اتصال به سرور برقرار نشد. دوباره تلاش کنید.", tone: "err" });
    } finally {
      setBusy(false);
    }
  }

  function go(next: AdminSection) {
    setSection(next);
    setQuery("");
    setStatusFilter("");
    setNotice(null);
    setConfirmRestoreId(null);
  }

  function openEditor(row: Row, index: number, copy = false) {
    const item: Row = { ...row };
    if (section === "products") {
      Object.assign(item, {
        oldPrice: row.oldPrice || 0,
        isNew: Boolean(row.isNew),
        bestSeller: Boolean(row.bestSeller),
      });
    }
    if (section === "gallery") item.consent = copy ? false : Boolean(row.consent);
    if (copy && section !== "gallery") item.slug = "";
    setNotice(null);
    setEdit({ item, index, copy });
  }

  const updateField = (key: string, value: unknown) => {
    setEdit((prev) => (prev ? { ...prev, item: { ...prev.item, [key]: value } } : null));
  };

  async function uploadGalleryPhoto(file: File) {
    if (file.size > 6291456) {
      setNotice({ text: "حداکثر حجم مجاز تصویر ۶ مگابایت است.", tone: "err" });
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const r = await fetch("/api/desk", { method: "PUT", body: file });
      const result = await r.json();
      if (!r.ok) {
        setNotice({ text: result.error || "بارگذاری انجام نشد.", tone: "err" });
        return;
      }
      updateField("photo", result.photo);
      setNotice({ text: "تصویر آپلود شد. برای انتشار روی «ذخیره تغییرات» بزنید.", tone: "ok" });
    } catch {
      setNotice({ text: "بارگذاری تصویر با خطا مواجه شد.", tone: "err" });
    } finally {
      setBusy(false);
    }
  }

  /* ── Initial session check skeleton ───────────────────────────── */
  if (booting) {
    return (
      <div className="grid min-h-[82svh] place-items-center bg-[#f4f5f1] px-4 pt-28 pb-16">
        <div className="flex flex-col items-center gap-3 text-sm font-bold text-[#4b6054]">
          <span className="size-9 animate-spin rounded-full border-2 border-[#2f563e]/20 border-t-[#2f563e]" />
          <span>در حال بررسی نشست مدیریت…</span>
        </div>
      </div>
    );
  }

  /* ── Sleek Executive Login Gate ───────────────────────────────── */
  if (!data) {
    return (
      <div className="min-h-[86svh] bg-[#f4f5f1] px-4 pt-28 pb-16 sm:px-8">
        <div className="mx-auto grid max-w-4xl overflow-hidden rounded-[28px] border border-[#1e3528]/12 bg-white shadow-[0_28px_70px_-34px_rgba(18,38,27,0.22)] lg:grid-cols-[1.08fr_0.92fr]">
          {/* Right column: Login Form */}
          <form
            className="flex flex-col justify-between p-7 sm:p-10 lg:p-12"
            onSubmit={(e) => {
              e.preventDefault();
              send({
                action: "login",
                password: new FormData(e.currentTarget).get("pass"),
              });
            }}
          >
            <div>
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-2xl bg-[#193829] text-[#dce8d4] shadow-sm">
                  <Glasses className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-bold text-[#52695b]">عینک ساهور مشهد</p>
                  <h1 className="text-2xl font-black tracking-tight text-[#14291e]">
                    ورود به میز مدیریت
                  </h1>
                </div>
              </div>

              <p className="mt-4 text-sm leading-7 text-[#53655a]">
                برای مدیریت سفارش‌ها، نوبت‌های بینایی‌سنجی، قیمت محصولات و محتوای وب‌سایت، رمز عبور مدیریت را وارد کنید.
              </p>

              <div className="mt-7 space-y-4">
                <label className="block space-y-2">
                  <span className="flex items-center gap-1.5 text-xs font-extrabold text-[#253c2f]">
                    <Lock className="size-3.5 text-[#2f563e]" aria-hidden="true" />
                    رمز عبور مدیریت
                  </span>
                  <div className="relative">
                    <input
                      required
                      name="pass"
                      type={showPass ? "text" : "password"}
                      dir="ltr"
                      autoComplete="current-password"
                      placeholder="••••••••••••••••"
                      className="w-full rounded-2xl border border-[#1d3528]/18 bg-[#fafaf8] py-3.5 pr-4 pl-12 text-right text-sm font-medium text-[#15281e] outline-none transition placeholder:text-[#8ea095] focus:border-[#2f563e] focus:bg-white focus:ring-4 focus:ring-[#2f563e]/10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((prev) => !prev)}
                      aria-label={showPass ? "پنهان کردن رمز عبور" : "نمایش رمز عبور"}
                      className="absolute top-1/2 left-2.5 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-xl text-[#5c7063] transition hover:bg-[#e8efe9] hover:text-[#1d3b2b]"
                    >
                      {showPass ? (
                        <EyeOff className="size-4" aria-hidden="true" />
                      ) : (
                        <Eye className="size-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </label>

                {notice && (
                  <div
                    role="status"
                    className={`flex items-start gap-2.5 rounded-2xl border px-3.5 py-3 text-xs font-bold leading-5 ${
                      notice.tone === "err"
                        ? "border-[#c73c3c]/25 bg-[#fdf2f2] text-[#9b2b2b]"
                        : "border-[#2f563e]/25 bg-[#eef6f0] text-[#1d4e31]"
                    }`}
                  >
                    <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    <span>{notice.text}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#1d3f2d] px-6 py-3.5 text-sm font-extrabold text-[#faf9f6] shadow-[0_12px_24px_-12px_rgba(29,63,45,0.65)] transition hover:bg-[#2a583f] disabled:cursor-not-allowed disabled:opacity-55"
                >
                  {busy ? "در حال بررسی…" : "ورود به پنل مدیریت"}
                  <ArrowUpLeft className="size-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="mt-8 flex items-center justify-between border-t border-[#1c3226]/10 pt-5 text-xs text-[#5d6e63]">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <ShieldCheck className="size-4 text-[#2f563e]" aria-hidden="true" />
                نشست امن ۸ ساعته
              </span>
              <Link
                href="/"
                className="font-bold text-[#2f563e] transition hover:underline"
              >
                بازگشت به فروشگاه
              </Link>
            </div>
          </form>

          {/* Left column: Editorial Brand Panel */}
          <div className="relative hidden flex-col justify-between overflow-hidden bg-[#152f22] p-9 text-[#f4f6f1] lg:flex">
            <div className="relative z-10 flex items-center justify-between text-xs font-semibold text-[#b8cbbd]">
              <span>اتاق کنترل ساهور</span>
              <span>مشهد · بلوار احمدآباد</span>
            </div>

            <div className="relative z-10 my-6 overflow-hidden rounded-2xl border border-white/14 bg-[#1c3d2d] shadow-2xl">
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src="/images/products/zeiss-titanium-panto/stone.webp"
                  alt="کلکسیون عینک ساهور"
                  fill
                  priority
                  loading="eager"
                  sizes="380px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#10241a]/85 via-transparent to-transparent" />
                <div className="absolute inset-x-4 bottom-3.5">
                  <p className="text-xs font-semibold text-[#cde0c5]">مدیریت یکپارچه کاتالوگ</p>
                  <p className="mt-0.5 text-sm font-extrabold text-white">
                    ویرایش زندهٔ محصولات، قیمت‌ها و نوبت‌های کلینیک
                  </p>
                </div>
              </div>
            </div>

            <ul className="relative z-10 space-y-2.5 text-xs leading-6 text-[#d2e0d5]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="size-4 shrink-0 text-[#a9d697]" aria-hidden="true" />
                پیگیری لحظه‌ای سفارش‌ها و نوبت‌های معاینه
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="size-4 shrink-0 text-[#a9d697]" aria-hidden="true" />
                ثبت خودکار تاریخچه با قابلیت بازگردانی نسخه
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="size-4 shrink-0 text-[#a9d697]" aria-hidden="true" />
                تغییر قیمت‌ها و موجودی بدون نیاز به کدنویسی
              </li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  /* ── Authenticated Workspace Data ─────────────────────────────── */
  const isTicket = section === "orders" || section === "bookings";
  const group =
    section === "history"
      ? [...data.history, { id: 0, label: "نسخه اولیه", created: 0 }]
      : isTicket
        ? data.tickets.filter((t) => t.kind === section)
        : section === "home"
          ? []
          : data.catalog[section];

  const rows: Row[] = (Array.isArray(group) ? group : [group]).map((row) => ({ ...row }));
  const visible = filterDeskRows(rows, query, statusFilter);
  const stats = computeAdminStats(data.tickets, data.catalog);

  const badgeCounts: Partial<Record<AdminSection, number>> = {
    orders: stats.newOrders,
    bookings: stats.newBookings,
    products: stats.totalProducts,
  };

  return (
    <div className="min-h-[88svh] bg-[#f4f5f1] px-3 pt-24 pb-16 text-[#15281e] sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-start gap-6 lg:grid-cols-[264px_minmax(0,1fr)]">
        {/* ── Sidebar Navigation ──────────────────────────────── */}
        <aside className="min-w-0 w-full overflow-hidden rounded-[24px] bg-[#142b20] p-3 text-[#eef3ed] shadow-[0_24px_50px_-28px_rgba(15,35,24,0.55)] lg:sticky lg:top-24 lg:p-4">
          <div className="mb-3 hidden items-center justify-between border-b border-white/10 px-2 pb-4 lg:flex">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-xl bg-white/12 text-[#d6efad]">
                <Glasses className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-black tracking-tight text-white">مدیریت ساهور</p>
                <p className="text-[11px] text-[#9eb5a6] tabular-nums">
                  نسخهٔ محتوا {faNum(data.version)}
                </p>
              </div>
            </div>
            <Link
              href="/"
              title="مشاهده فروشگاه"
              aria-label="مشاهده فروشگاه"
              className="grid size-8 place-items-center rounded-lg text-[#a9c0b1] transition hover:bg-white/10 hover:text-white"
            >
              <ArrowUpLeft className="size-4" aria-hidden="true" />
            </Link>
          </div>

          <nav aria-label="بخش‌های پنل مدیریت" className="flex gap-1.5 overflow-x-auto pb-1 lg:block lg:space-y-4 lg:overflow-visible lg:pb-0">
            {ADMIN_NAV_GROUPS.map((grp) => (
              <div key={grp.id} className="flex shrink-0 items-center gap-1 lg:block lg:space-y-1">
                <p className="hidden px-2.5 pb-1 text-[11px] font-bold text-[#8ca696] lg:block">
                  {grp.label}
                </p>
                {grp.items.map((key) => {
                  const Icon = SECTION_ICONS[key];
                  const active = section === key;
                  const count = badgeCounts[key];
                  const highlightCount = (key === "orders" || key === "bookings") && (count ?? 0) > 0;
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-current={active ? "page" : undefined}
                      onClick={() => go(key)}
                      className={`flex shrink-0 cursor-pointer items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-xs font-bold whitespace-nowrap transition lg:w-full ${
                        active
                          ? "bg-[#d6efad] text-[#142b20] shadow-sm"
                          : "text-[#d2dfd5] hover:bg-white/8 hover:text-white"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="size-4 shrink-0" aria-hidden="true" />
                        <span>{ADMIN_SECTION_META[key].label}</span>
                      </span>
                      {typeof count === "number" && count > 0 && (
                        <span
                          className={`min-w-5 rounded-md px-1.5 py-0.5 text-center text-[11px] font-extrabold tabular-nums ${
                            active
                              ? "bg-[#142b20]/15 text-[#142b20]"
                              : highlightCount
                                ? "bg-[#d6efad]/20 text-[#d6efad]"
                                : "bg-white/8 text-[#a6bbb0]"
                          }`}
                        >
                          {faNum(count)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}

            <div className="flex shrink-0 items-center lg:block lg:border-t lg:border-white/10 lg:pt-3">
              <button
                type="button"
                disabled={busy}
                onClick={() => send({ action: "logout" })}
                className="flex shrink-0 cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-bold whitespace-nowrap text-[#f2b8b5] transition hover:bg-[#e5534b]/15 hover:text-[#ffd2cf] disabled:opacity-50 lg:w-full"
              >
                <LogOut className="size-4 shrink-0" aria-hidden="true" />
                <span>خروج از حساب</span>
              </button>
            </div>
          </nav>
        </aside>

        {/* ── Main Workspace Canvas ───────────────────────────── */}
        <section className="min-w-0 space-y-6">
          {/* Top Bar Contract: Breadcrumb + Title + Actions */}
          <header className="flex flex-wrap items-center justify-between gap-4 rounded-[22px] border border-[#1d3427]/10 bg-white px-5 py-4 shadow-[0_10px_28px_-22px_rgba(18,38,27,0.2)] sm:px-6">
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-[#5a6f62]">
                <span>مدیریت ساهور</span>
                <span aria-hidden="true">/</span>
                <span className="text-[#2f563e]">{ADMIN_SECTION_META[section].label}</span>
              </p>
              <h1 className="mt-1 text-xl font-black tracking-tight text-[#14291e] sm:text-2xl">
                {ADMIN_SECTION_META[section].label}
              </h1>
              <p className="mt-0.5 text-xs text-[#5d7064]">
                {ADMIN_SECTION_META[section].subtitle}
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={() => send()}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#1d3427]/14 bg-[#fafaf7] px-4 py-2.5 text-xs font-bold whitespace-nowrap text-[#1e372a] transition hover:border-[#2f563e]/40 hover:bg-[#eef4f0] disabled:opacity-55"
              >
                <RefreshCw
                  className={`size-3.5 ${busy ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
                بازخوانی
              </button>
              <Link
                href="/shop"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1e402e] px-4 py-2.5 text-xs font-extrabold whitespace-nowrap text-[#faf9f6] transition hover:bg-[#2c5942]"
              >
                مشاهده فروشگاه
                <ArrowUpLeft className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </header>

          {/* Status Feedback Banner */}
          {!edit && notice && (
            <div
              role="status"
              className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs font-bold ${
                notice.tone === "err"
                  ? "border-[#c73c3c]/25 bg-[#fdf2f2] text-[#9b2b2b]"
                  : "border-[#2f563e]/25 bg-[#eef7f1] text-[#1a5031]"
              }`}
            >
              <span className="flex items-center gap-2">
                {notice.tone === "err" ? (
                  <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
                )}
                {notice.text}
              </span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label="بستن پیام"
                className="cursor-pointer rounded-lg p-1 opacity-70 hover:bg-black/5 hover:opacity-100"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* ── HOME OVERVIEW ─────────────────────────────────── */}
          {section === "home" ? (
            <div className="space-y-6">
              {/* 4-Column KPI Strip */}
              <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
                {[
                  {
                    key: "orders" as const,
                    label: "سفارش جدید",
                    value: stats.newOrders,
                    meta: `از مجموع ${faNum(stats.totalOrders)} سفارش`,
                    icon: ShoppingBag,
                    accent: true,
                    filterNew: true,
                  },
                  {
                    key: "bookings" as const,
                    label: "نوبت جدید",
                    value: stats.newBookings,
                    meta: `از مجموع ${faNum(stats.totalBookings)} نوبت`,
                    icon: CalendarDays,
                    accent: false,
                    filterNew: true,
                  },
                  {
                    key: "products" as const,
                    label: "کاتالوگ عینک",
                    value: stats.totalProducts,
                    meta:
                      stats.outOfStockProducts > 0
                        ? `${faNum(stats.outOfStockProducts)} مدل ناموجود`
                        : "همه مدل‌ها موجود",
                    icon: Glasses,
                    accent: false,
                    filterNew: false,
                  },
                  {
                    key: "gallery" as const,
                    label: "تصاویر آلبوم",
                    value: stats.publishedGallery,
                    meta: "منتشرشده در گالری سایت",
                    icon: Images,
                    accent: false,
                    filterNew: false,
                  },
                ].map(({ key, label, value, meta, icon: Icon, accent, filterNew }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      go(key);
                      if (filterNew) setStatusFilter("جدید");
                    }}
                    className={`group flex cursor-pointer flex-col justify-between rounded-[20px] border p-5 text-right transition hover:-translate-y-0.5 ${
                      accent
                        ? "border-[#204231] bg-[#1a3a2a] text-white shadow-[0_18px_34px_-22px_rgba(20,45,32,0.7)]"
                        : "border-[#1d3427]/10 bg-white text-[#15281e] hover:border-[#2f563e]/35 hover:shadow-[0_14px_28px_-22px_rgba(20,45,32,0.28)]"
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span
                        className={`grid size-9 place-items-center rounded-xl ${
                          accent
                            ? "bg-white/14 text-[#d6efad]"
                            : "bg-[#f0f4ef] text-[#2f563e]"
                        }`}
                      >
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <ArrowUpLeft
                        className={`size-4 transition group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 ${
                          accent ? "text-[#b6d1be]" : "text-[#7a8f82]"
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                    <div className="mt-5">
                      <p className="text-3xl font-black tracking-tight tabular-nums">
                        {faNum(value)}
                      </p>
                      <p
                        className={`mt-1 text-xs font-extrabold ${
                          accent ? "text-[#e5f1e2]" : "text-[#263d30]"
                        }`}
                      >
                        {label}
                      </p>
                      <p
                        className={`mt-0.5 text-[11px] ${
                          accent ? "text-[#a9c4b2]" : "text-[#63766a]"
                        }`}
                      >
                        {meta}
                      </p>
                    </div>
                  </button>
                ))}
              </div>

              {/* 2-Column Activity + Quick Controls */}
              <div className="grid gap-5 lg:grid-cols-[1.45fr_1fr]">
                {/* Recent Tickets Table */}
                <div className="rounded-[22px] border border-[#1d3427]/10 bg-white p-5 sm:p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h2 className="text-base font-black text-[#14291e]">آخرین درخواست‌ها</h2>
                      <p className="text-xs text-[#617468]">
                        سفارش‌ها و نوبت‌های اخیر مشتریان
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-bold">
                      <button
                        type="button"
                        onClick={() => go("orders")}
                        className="cursor-pointer rounded-lg px-2.5 py-1.5 text-[#2f563e] transition hover:bg-[#eef4ef]"
                      >
                        همه سفارش‌ها
                      </button>
                    </div>
                  </div>

                  {data.tickets.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[#1d3427]/14 bg-[#fafaf7] px-5 py-10 text-center">
                      <p className="text-sm font-bold text-[#2b4034]">
                        هنوز سفارشی یا نوبتی ثبت نشده است
                      </p>
                      <p className="mt-1 text-xs text-[#617468]">
                        به محض ثبت سفارش در فروشگاه یا رزرو نوبت، درخواست‌ها اینجا نمایش داده می‌شوند.
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-[#1d3427]/8">
                      {data.tickets.slice(0, 8).map((t) => {
                        const tone = getStatusTone(t.status);
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => {
                              go(t.kind);
                              setQuery(t.id);
                            }}
                            className="flex w-full cursor-pointer items-center justify-between gap-3 py-3 text-right transition hover:bg-[#f8faf7] -mx-2 px-2 rounded-xl"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-extrabold text-[#16291f]">
                                {t.name}
                              </p>
                              <p className="mt-0.5 text-xs text-[#5f7266] tabular-nums">
                                {ADMIN_SECTION_META[t.kind].label} · {formatDate(t.created)}
                              </p>
                            </div>
                            <span
                              className={`shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-bold ${TONE_STYLES[tone]}`}
                            >
                              {t.status}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* System Revision & Quick Jump Panel */}
                <div className="space-y-5">
                  <div className="rounded-[22px] border border-[#1d3427]/10 bg-white p-5 sm:p-6">
                    <div className="flex items-center justify-between">
                      <h2 className="text-base font-black text-[#14291e]">آخرین تغییر محتوا</h2>
                      <span className="text-xs font-extrabold text-[#2f563e] tabular-nums">
                        نسخه {faNum(data.version)}
                      </span>
                    </div>
                    <p className="mt-2.5 text-sm font-bold text-[#263d30]">
                      {data.history[0]?.label || "نسخه اولیه"}
                    </p>
                    {data.history[0]?.created ? (
                      <p className="mt-1 text-xs text-[#617468] tabular-nums">
                        ثبت‌شده در {formatDate(data.history[0].created)}
                      </p>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => go("history")}
                      className="mt-4 inline-flex cursor-pointer items-center gap-1.5 text-xs font-extrabold text-[#2f563e] hover:underline"
                    >
                      <History className="size-3.5" aria-hidden="true" />
                      مشاهده تاریخچه و بازگردانی
                    </button>
                  </div>

                  <div className="rounded-[22px] border border-[#1d3427]/10 bg-white p-5 sm:p-6">
                    <h2 className="mb-3 text-base font-black text-[#14291e]">دسترسی سریع</h2>
                    <div className="divide-y divide-[#1d3427]/8">
                      {(
                        [
                          ["products", "ویرایش محصولات و قیمت‌ها", `${faNum(stats.totalProducts)} عینک`],
                          ["prices", "تعرفه پایه ساخت عینک", "طراح سه‌بعدی"],
                          ["contact", "ساعت کاری و اطلاعات تماس", "فوتر و تماس"],
                        ] as const
                      ).map(([target, title, meta]) => (
                        <button
                          key={target}
                          type="button"
                          onClick={() => go(target)}
                          className="flex w-full cursor-pointer items-center justify-between gap-3 py-3 text-right transition hover:text-[#2f563e]"
                        >
                          <div>
                            <p className="text-xs font-extrabold text-[#192f23]">{title}</p>
                            <p className="mt-0.5 text-[11px] text-[#63766a]">{meta}</p>
                          </div>
                          <ArrowUpLeft className="size-4 text-[#73877b]" aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* ── SECTION LIST / MANAGEMENT VIEW ────────────────── */
            <div className="rounded-[22px] border border-[#1d3427]/10 bg-white">
              {/* Search & Segmented Filter Toolbar */}
              {Array.isArray(group) && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1d3427]/10 px-5 py-4">
                  <div className="relative min-w-[210px] flex-1 max-w-sm">
                    <Search
                      className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-[#6b7f73]"
                      aria-hidden="true"
                    />
                    <input
                      aria-label="جست‌وجو در این بخش"
                      placeholder="جست‌وجو بر اساس نام، کد یا متن…"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      className="w-full rounded-xl border border-[#1d3427]/14 bg-[#fafaf7] py-2 pr-10 pl-8 text-xs font-medium text-[#16291f] outline-none transition placeholder:text-[#7c9084] focus:border-[#2f563e] focus:bg-white focus:ring-2 focus:ring-[#2f563e]/12"
                    />
                    {query && (
                      <button
                        type="button"
                        onClick={() => setQuery("")}
                        aria-label="پاک کردن جست‌وجو"
                        className="absolute top-1/2 left-2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-[#6b7f73] hover:bg-black/5"
                      >
                        <X className="size-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {isTicket && (
                      <div
                        role="group"
                        aria-label="فیلتر وضعیت"
                        className="flex flex-wrap items-center gap-1 rounded-xl bg-[#f2f4ef] p-1"
                      >
                        <button
                          type="button"
                          onClick={() => setStatusFilter("")}
                          className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                            statusFilter === ""
                              ? "bg-white text-[#14291e] shadow-xs"
                              : "text-[#586d60] hover:text-[#14291e]"
                          }`}
                        >
                          همه
                        </button>
                        {statuses[section].map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setStatusFilter(st)}
                            className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                              statusFilter === st
                                ? "bg-white text-[#14291e] shadow-xs"
                                : "text-[#586d60] hover:text-[#14291e]"
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    )}
                    <span className="text-xs font-bold text-[#617468] tabular-nums">
                      {faNum(visible.length)} مورد
                    </span>
                  </div>
                </div>
              )}

              {/* Contextual hint for prices/tickets */}
              {(section === "prices" || isTicket) && (
                <div className="border-b border-[#1d3427]/8 bg-[#fafaf7] px-5 py-2.5 text-xs text-[#54685c]">
                  {section === "prices"
                    ? "قیمت پایهٔ هر فرم فریم به تومان است؛ جنس فریم و نوع عدسی در طراح سه‌بعدی به‌صورت جداگانه محاسبه می‌شوند."
                    : "درخواست‌های ثبت‌شده توسط مشتریان در فروشگاه · تسویه فعلاً با هماهنگی تلفنی انجام می‌شود."}
                </div>
              )}

              {/* Data Rows */}
              {!visible.length ? (
                <div className="px-6 py-14 text-center">
                  <p className="text-sm font-extrabold text-[#21382c]">موردی پیدا نشد</p>
                  <p className="mt-1 text-xs text-[#64776b]">
                    عبارت جست‌وجو یا فیلتر وضعیت را تغییر دهید.
                  </p>
                  {(query || statusFilter) && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery("");
                        setStatusFilter("");
                      }}
                      className="mt-4 cursor-pointer rounded-xl border border-[#1d3427]/16 bg-white px-4 py-2 text-xs font-bold text-[#2f563e] hover:bg-[#eef4ef]"
                    >
                      پاک کردن فیلترها
                    </button>
                  )}
                </div>
              ) : (
                <div className="divide-y divide-[#1d3427]/8">
                  {visible.map(({ row: r, index }) => {
                    const slug = typeof r.slug === "string" ? r.slug : "";
                    const productThumb =
                      section === "products" && slug ? getProductCardPhoto(slug)?.src : undefined;
                    const thumbSrc =
                      section === "gallery" && typeof r.photo === "string"
                        ? r.photo
                        : productThumb;
                    const statusLabel = isTicket
                      ? String(r.status ?? "")
                      : section === "products"
                        ? r.inStock
                          ? "موجود"
                          : "ناموجود"
                        : null;
                    const statusTone = statusLabel ? getStatusTone(statusLabel) : null;
                    const isRestoringThis =
                      section === "history" && confirmRestoreId === Number(r.id);

                    return (
                      <div
                        key={String(r.id ?? r.slug ?? index)}
                        className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 transition hover:bg-[#fafbf8]"
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-3.5">
                          {thumbSrc && (
                            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[#1d3427]/10 bg-[#eef0ea]">
                              <Image
                                src={thumbSrc}
                                alt=""
                                fill
                                unoptimized={section === "gallery"}
                                sizes="64px"
                                className="object-cover"
                              />
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="truncate text-sm font-extrabold text-[#15291f]">
                                {String(
                                  r.title ||
                                    r.name ||
                                    r.label ||
                                    ADMIN_SECTION_META[section].label,
                                )}
                              </p>
                              {section === "products" && typeof r.brand === "string" && (
                                <span className="font-latin text-[11px] font-bold text-[#5e7366]">
                                  {r.brand}
                                </span>
                              )}
                            </div>
                            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5d7064] tabular-nums">
                              {isTicket ? (
                                <>
                                  <span dir="ltr" className="font-semibold text-[#2d4537]">
                                    {String(r.id)}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span dir="ltr">{String(r.phone)}</span>
                                  <span aria-hidden="true">·</span>
                                  <span>{String(r.slot || formatDate(Number(r.created)))}</span>
                                </>
                              ) : section === "products" ? (
                                <>
                                  <span className="font-extrabold text-[#1b3a29]">
                                    {toman(Number(r.price))}
                                  </span>
                                  {Number(r.oldPrice) > Number(r.price) && (
                                    <del className="text-[#8a9b90]">
                                      {toman(Number(r.oldPrice))}
                                    </del>
                                  )}
                                  {typeof r.size === "string" && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span dir="ltr">{r.size}</span>
                                    </>
                                  )}
                                </>
                              ) : r.created ? (
                                <span>{formatDate(Number(r.created))}</span>
                              ) : (
                                <span className="line-clamp-1">
                                  {String(r.desc || r.alt || r.excerpt || r.address || "")}
                                </span>
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          {statusLabel && statusTone && (
                            <span
                              className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold ${TONE_STYLES[statusTone]}`}
                            >
                              {statusLabel}
                            </span>
                          )}

                          {section === "history" ? (
                            isRestoringThis ? (
                              <div className="flex items-center gap-1.5 rounded-xl border border-[#b87314]/30 bg-[#fdf6e9] px-2.5 py-1">
                                <span className="text-xs font-bold text-[#8f560b]">بازگردانی شود؟</span>
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => send({ action: "restore", id: r.id })}
                                  className="cursor-pointer rounded-lg bg-[#8f560b] px-2.5 py-1 text-xs font-bold text-white hover:bg-[#744406]"
                                >
                                  تأیید
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmRestoreId(null)}
                                  className="cursor-pointer rounded-lg px-2 py-1 text-xs font-bold text-[#526559] hover:bg-black/5"
                                >
                                  لغو
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => setConfirmRestoreId(Number(r.id))}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#1d3427]/14 bg-white px-3 py-2 text-xs font-bold text-[#1f3b2c] transition hover:border-[#2f563e]/40 hover:bg-[#eef4ef] disabled:opacity-50"
                              >
                                <RotateCcw className="size-3.5" aria-hidden="true" />
                                بازگردانی
                              </button>
                            )
                          ) : (
                            <>
                              {["products", "gallery", "posts"].includes(section) && (
                                <button
                                  type="button"
                                  onClick={() => openEditor(r, index, true)}
                                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#1d3427]/14 bg-white px-3 py-2 text-xs font-bold text-[#354c3e] transition hover:border-[#2f563e]/35 hover:bg-[#f2f6f2]"
                                >
                                  <Copy className="size-3.5" aria-hidden="true" />
                                  ساخت مشابه
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => openEditor(r, index)}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#e9f1ea] px-3.5 py-2 text-xs font-extrabold text-[#193d2b] transition hover:bg-[#204231] hover:text-white"
                              >
                                <Pencil className="size-3.5" aria-hidden="true" />
                                {isTicket ? "پیگیری" : "ویرایش"}
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* ── Sleek Editor Modal ────────────────────────────────── */}
      <AdminEditorDialog
        dialogRef={modal}
        edit={edit}
        section={section}
        isTicket={isTicket}
        busy={busy}
        message={notice?.text ?? ""}
        canDeleteGallery={section === "gallery" && Boolean(edit && !edit.copy) && rows.length > 1}
        onClose={() => setEdit(null)}
        onChange={updateField}
        onUploadPhoto={uploadGalleryPhoto}
        onDelete={() =>
          edit &&
          send({
            action: "delete",
            section,
            index: edit.index,
            item: edit.item,
          })
        }
        onSubmit={() =>
          edit &&
          send({
            action: isTicket ? "ticket" : edit.copy ? "copy" : "save",
            section,
            index: edit.index,
            item: edit.item,
            slug: edit.item.slug,
            id: edit.item.id,
            status: edit.item.status,
            note: edit.item.note,
          })
        }
      />
    </div>
  );
}
