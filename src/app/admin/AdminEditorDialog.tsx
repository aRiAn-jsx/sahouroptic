"use client";

import Image from "next/image";
import { useState, type RefObject } from "react";
import { AlertCircle, Plus, Trash2, Upload, X } from "lucide-react";
import { ALBUMS } from "@/lib/content";
import { statuses, type Ticket } from "@/lib/catalog";
import { faNum } from "@/lib/format";
import { ADMIN_SECTION_META, type AdminSection } from "@/lib/adminDesk";
import styles from "./desk.module.css";

export type Row = Record<string, unknown>;

export interface EditState {
  item: Row;
  index: number;
  copy: boolean;
}

const FIELD_LABELS: Record<string, string> = {
  name: "نام محصول",
  brand: "برند",
  price: "قیمت (تومان)",
  oldPrice: "قیمت قبل از تخفیف (صفر برای حذف)",
  size: "ابعاد فریم (میلی‌متر)",
  material: "جنس بدنه",
  description: "توضیحات محصول",
  inStock: "موجود در فروشگاه",
  bestSeller: "پرفروش",
  isNew: "محصول جدید",
  title: "عنوان",
  desc: "شرح خدمت",
  minutes: "مدت زمان (دقیقه)",
  intro: "متن معرفی",
  story: "داستان ساهور",
  range: "محصولات و خدمات (هر مورد در یک سطر)",
  advice: "متن راهنمای تماس",
  phone: "تلفن ثابت",
  mobile: "موبایل و واتساپ",
  address: "نشانی گالری",
  hours: "ساعت کاری",
  closed: "روزهای تعطیل",
  instagram: "لینک اینستاگرام",
  bale: "لینک پیام‌رسان بله",
  album: "آلبوم",
  alt: "متن جایگزین تصویر (Alt)",
  consent: "رضایت کتبی انتشار قبل و بعد دریافت شده است",
  excerpt: "خلاصهٔ مقاله",
  category: "دسته‌بندی",
  date: "تاریخ انتشار",
  read: "زمان مطالعه (دقیقه)",
  body: "متن مقاله",
  round: "فریم گرد",
  rectangle: "فریم مستطیلی",
  cateye: "فریم گربه‌ای",
  aviator: "فریم خلبانی",
  hexagon: "فریم شش‌ضلعی",
  panto: "فریم پنتو",
  status: "وضعیت پیگیری",
  note: "یادداشت داخلی تیم",
  slug: "شناسه انگلیسی صفحه جدید (Slug)",
};

const TEXTAREA_FIELDS = new Set([
  "story",
  "range",
  "intro",
  "desc",
  "note",
  "description",
  "excerpt",
  "advice",
]);

const COMPACT_FIELDS = new Set([
  "brand",
  "size",
  "price",
  "oldPrice",
  "minutes",
  "phone",
  "mobile",
  "date",
  "read",
  "category",
  "album",
  "status",
  "round",
  "rectangle",
  "cateye",
  "aviator",
  "hexagon",
  "panto",
]);

export function AdminEditorDialog({
  dialogRef,
  edit,
  section,
  isTicket,
  busy,
  message,
  canDeleteGallery,
  onClose,
  onChange,
  onSubmit,
  onDelete,
  onUploadPhoto,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>;
  edit: EditState | null;
  section: AdminSection;
  isTicket: boolean;
  busy: boolean;
  message: string;
  canDeleteGallery: boolean;
  onClose: () => void;
  onChange: (key: string, value: unknown) => void;
  onSubmit: () => void;
  onDelete: () => void;
  onUploadPhoto: (file: File) => Promise<void>;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleClose = () => {
    setConfirmDelete(false);
    onClose();
  };

  const editableEntries = edit
    ? Object.entries(edit.item).filter(([k]) =>
        isTicket
          ? ["status", "note"].includes(k)
          : Boolean(FIELD_LABELS[k]) &&
            (k !== "slug" || edit.copy) &&
            (k !== "category" || section === "posts"),
      )
    : [];

  const booleanEntries = editableEntries.filter(([, v]) => typeof v === "boolean");
  const valueEntries = editableEntries.filter(([, v]) => typeof v !== "boolean");

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      onCancel={(e) => {
        e.preventDefault();
        handleClose();
      }}
    >
      {edit && (
        <form
          className="flex max-h-[88svh] flex-col"
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit();
          }}
        >
          {/* Sticky Header */}
          <div className="flex items-center justify-between gap-4 border-b border-[#1c3226]/10 bg-[#fafaf7] px-6 py-4">
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#52695b]">
                {ADMIN_SECTION_META[section].label}
              </p>
              <h2 className="truncate text-lg font-black text-[#14291e]">
                {edit.copy
                  ? "ساخت مورد مشابه"
                  : isTicket
                    ? `پیگیری درخواست ${String(edit.item.id ?? "")}`
                    : String(edit.item.name || edit.item.title || "ویرایش اطلاعات")}
              </h2>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="بستن پنجره ویرایش"
              className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-xl border border-[#1c3226]/12 bg-white text-[#354c3f] transition hover:border-[#1c3226]/30 hover:bg-[#eef3ef]"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            {isTicket && (
              <div className="rounded-2xl border border-[#2f563e]/15 bg-[#f4f8f5] p-4 text-sm text-[#22392c]">
                <p className="mb-1.5 text-xs font-extrabold text-[#2f563e]">خلاصهٔ درخواست مشتری</p>
                <p className="whitespace-pre-line leading-7">
                  {[edit.item.name, edit.item.phone, edit.item.slot, edit.item.details]
                    .filter(Boolean)
                    .join("\n")}
                </p>
              </div>
            )}

            {edit.copy && section === "products" && (
              <p className="rounded-xl border border-[#1c3226]/10 bg-[#f6f7f3] px-3.5 py-2.5 text-xs leading-6 text-[#4d6255]">
                فرم، تصویر و دسته‌بندی از کالای انتخاب‌شده به مدل جدید منتقل می‌شود؛ کافی است شناسهٔ انگلیسی یکتا و مشخصات جدید را وارد کنید.
              </p>
            )}

            {section === "gallery" && (
              <div className="space-y-3 rounded-2xl border border-dashed border-[#2f563e]/30 bg-[#f8faf7] p-4">
                <div className="flex flex-wrap items-center gap-4">
                  {typeof edit.item.photo === "string" && edit.item.photo && (
                    <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-[#1c3226]/10 bg-white">
                      <Image
                        src={edit.item.photo}
                        alt="پیش‌نمایش تصویر"
                        fill
                        unoptimized
                        sizes="96px"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <label className="flex min-w-0 flex-1 cursor-pointer flex-col gap-1.5">
                    <span className="inline-flex items-center gap-2 text-xs font-extrabold text-[#1f3b2c]">
                      <Upload className="size-4 text-[#2f563e]" aria-hidden="true" />
                      بارگذاری تصویر جدید (JPEG / PNG / WebP · حداکثر ۶ مگابایت)
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/webp,image/jpeg"
                      disabled={busy}
                      className="block w-full text-xs text-[#54675c] file:ml-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#2f563e] file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white hover:file:bg-[#3c6b4e]"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) await onUploadPhoto(file);
                      }}
                    />
                  </label>
                </div>
              </div>
            )}

            {/* Value inputs in responsive 2-col grid */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {valueEntries.map(([k, v]) => {
                const text = String(v ?? "");
                if (k === "body") {
                  const blocks = v as { p: string; h?: string }[];
                  return (
                    <div key={k} className="space-y-3 sm:col-span-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-[#1f372a]">
                          {FIELD_LABELS[k]}
                        </span>
                        <button
                          type="button"
                          onClick={() => onChange(k, [...blocks, { p: "" }])}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#2f563e]/25 bg-[#eef5f0] px-2.5 py-1 text-xs font-bold text-[#2f563e] transition hover:bg-[#e1eee5]"
                        >
                          <Plus className="size-3.5" aria-hidden="true" />
                          افزودن بند
                        </button>
                      </div>
                      <div className="divide-y divide-[#1c3226]/10 rounded-2xl border border-[#1c3226]/12 bg-[#fafaf7]">
                        {blocks.map((block, i) => (
                          <div key={i} className="space-y-2.5 p-4">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-[#4f6457]">
                                بند {faNum(i + 1)}
                              </span>
                              <button
                                type="button"
                                disabled={blocks.length === 1}
                                onClick={() =>
                                  onChange(
                                    k,
                                    blocks.filter((_, j) => i !== j),
                                  )
                                }
                                className="inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-[#a33b3b] transition hover:underline disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <Trash2 className="size-3.5" aria-hidden="true" />
                                حذف بند
                              </button>
                            </div>
                            <input
                              placeholder="میان‌تیتر (اختیاری)"
                              value={block.h || ""}
                              onChange={(e) =>
                                onChange(
                                  k,
                                  blocks.map((b, j) =>
                                    j === i ? { ...b, h: e.target.value } : b,
                                  ),
                                )
                              }
                              className="w-full rounded-xl border border-[#1c3226]/15 bg-white px-3.5 py-2.5 text-sm text-[#17281e] outline-none transition focus:border-[#2f563e] focus:ring-2 focus:ring-[#2f563e]/15"
                            />
                            <textarea
                              required
                              rows={3}
                              value={block.p}
                              onChange={(e) =>
                                onChange(
                                  k,
                                  blocks.map((b, j) =>
                                    j === i ? { ...b, p: e.target.value } : b,
                                  ),
                                )
                              }
                              className="w-full resize-y rounded-xl border border-[#1c3226]/15 bg-white px-3.5 py-2.5 text-sm leading-6 text-[#17281e] outline-none transition focus:border-[#2f563e] focus:ring-2 focus:ring-[#2f563e]/15"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                }

                const spanFull = !COMPACT_FIELDS.has(k);
                const isLtr =
                  k === "slug" ||
                  k === "phone" ||
                  k === "mobile" ||
                  k === "instagram" ||
                  k === "bale" ||
                  k === "size";

                return (
                  <label
                    key={k}
                    className={`flex flex-col gap-1.5 ${spanFull ? "sm:col-span-2" : ""}`}
                  >
                    <span className="text-xs font-bold text-[#354c3e]">{FIELD_LABELS[k]}</span>
                    {k === "album" || k === "status" ? (
                      <select
                        value={text}
                        onChange={(e) => onChange(k, e.target.value)}
                        className="w-full rounded-xl border border-[#1c3226]/16 bg-white px-3.5 py-2.5 text-sm font-medium text-[#16261d] outline-none transition focus:border-[#2f563e] focus:ring-2 focus:ring-[#2f563e]/15"
                      >
                        {k === "album"
                          ? ALBUMS.map((a) => (
                              <option key={a.id} value={a.id}>
                                {a.fa}
                              </option>
                            ))
                          : statuses[edit.item.kind as Ticket["kind"]].map((x) => (
                              <option key={x} value={x}>
                                {x}
                              </option>
                            ))}
                      </select>
                    ) : TEXTAREA_FIELDS.has(k) ? (
                      <textarea
                        required={k !== "note"}
                        rows={k === "story" || k === "range" ? 4 : 3}
                        value={text}
                        onChange={(e) => onChange(k, e.target.value)}
                        className="w-full resize-y rounded-xl border border-[#1c3226]/16 bg-white px-3.5 py-2.5 text-sm leading-7 text-[#16261d] outline-none transition focus:border-[#2f563e] focus:ring-2 focus:ring-[#2f563e]/15"
                      />
                    ) : (
                      <input
                        required
                        type={typeof v === "number" ? "number" : "text"}
                        dir={isLtr ? "ltr" : undefined}
                        value={text}
                        onChange={(e) =>
                          onChange(
                            k,
                            typeof v === "number" ? Number(e.target.value) : e.target.value,
                          )
                        }
                        className={`w-full rounded-xl border border-[#1c3226]/16 bg-white px-3.5 py-2.5 text-sm text-[#16261d] tabular-nums outline-none transition focus:border-[#2f563e] focus:ring-2 focus:ring-[#2f563e]/15 ${
                          isLtr ? "text-right" : ""
                        }`}
                      />
                    )}
                  </label>
                );
              })}
            </div>

            {/* Boolean switches */}
            {booleanEntries.length > 0 && (
              <div className="grid grid-cols-1 gap-2.5 border-t border-[#1c3226]/10 pt-4 sm:grid-cols-2">
                {booleanEntries.map(([k, v]) => (
                  <label
                    key={k}
                    className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#1c3226]/12 bg-[#fafaf7] px-3.5 py-3 transition hover:border-[#2f563e]/35"
                  >
                    <span className="text-xs font-bold text-[#243a2d]">{FIELD_LABELS[k]}</span>
                    <input
                      type="checkbox"
                      checked={Boolean(v)}
                      onChange={(e) => onChange(k, e.target.checked)}
                      className="size-4 cursor-pointer rounded accent-[#2f563e]"
                    />
                  </label>
                ))}
              </div>
            )}

            {message && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-[#c73c3c]/25 bg-[#fdf2f2] px-3.5 py-2.5 text-xs font-bold text-[#9e2b2b]"
              >
                <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
                <span>{message}</span>
              </div>
            )}
          </div>

          {/* Sticky Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1c3226]/10 bg-[#fafaf7] px-6 py-4">
            <div className="flex items-center gap-2">
              {canDeleteGallery && !confirmDelete && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#c73c3c]/25 bg-white px-3.5 py-2 text-xs font-bold text-[#a33131] transition hover:bg-[#fdf2f2] disabled:opacity-50"
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                  حذف از آلبوم
                </button>
              )}
              {canDeleteGallery && confirmDelete && (
                <div className="flex items-center gap-2 rounded-xl border border-[#c73c3c]/30 bg-[#fdf2f2] px-2.5 py-1.5">
                  <span className="text-xs font-bold text-[#9e2b2b]">حذف شود؟</span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setConfirmDelete(false);
                      onDelete();
                    }}
                    className="cursor-pointer rounded-lg bg-[#b83232] px-2.5 py-1 text-xs font-bold text-white transition hover:bg-[#992525]"
                  >
                    بله، حذف
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="cursor-pointer rounded-lg px-2 py-1 text-xs font-bold text-[#4a5c51] hover:bg-black/5"
                  >
                    انصراف
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleClose}
                className="cursor-pointer rounded-xl border border-[#1c3226]/15 bg-white px-4 py-2.5 text-xs font-bold text-[#354c3e] transition hover:bg-[#eef3ef]"
              >
                انصراف
              </button>
              <button
                type="submit"
                disabled={busy}
                className="cursor-pointer rounded-xl bg-[#204231] px-5 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#2c5942] disabled:opacity-55"
              >
                {busy ? "در حال ذخیره…" : "ذخیره تغییرات"}
              </button>
            </div>
          </div>
        </form>
      )}
    </dialog>
  );
}
