"use client";
import { useEffect, useState, useRef } from "react";
import {
  LayoutDashboard,
  CalendarDays,
  ShoppingBag,
  Images,
  Settings2,
  BookOpen,
  Glasses,
  History,
  Phone,
  ScanEye,
  Info,
  LogOut,
  RefreshCw,
  Search,
  ArrowUpLeft,
} from "lucide-react";
import { ALBUMS } from "@/lib/content";
import { statuses, type Ticket, type Catalog } from "@/lib/catalog";
import { faNum, toman } from "@/lib/format";
import s from "./desk.module.css";
const nav = {
  home: ["نمای کلی", LayoutDashboard],
  orders: ["سفارش‌ها", ShoppingBag],
  bookings: ["نوبت‌ها", CalendarDays],
  products: ["محصولات", Glasses],
  services: ["خدمات", ScanEye],
  prices: ["قیمت ساخت عینک", Settings2],
  gallery: ["آلبوم", Images],
  posts: ["مجله", BookOpen],
  about: ["درباره ما", Info],
  contact: ["اطلاعات تماس", Phone],
  history: ["تاریخچه محتوا", History],
} as const;
const fields: Record<string, string> = {
  name: "نام محصول",
  brand: "برند",
  price: "قیمت (تومان)",
  oldPrice: "قیمت قبل از تخفیف (صفر برای حذف)",
  size: "اندازه",
  material: "جنس",
  description: "توضیحات",
  inStock: "موجود",
  bestSeller: "پرفروش",
  isNew: "جدید",
  title: "عنوان",
  desc: "شرح خدمت",
  minutes: "زمان (دقیقه)",
  intro: "معرفی",
  story: "داستان",
  range: "محصولات و خدمات (هر مورد در یک سطر)",
  advice: "راهنمای تماس",
  phone: "تلفن ثابت",
  mobile: "موبایل و واتساپ",
  address: "آدرس",
  hours: "ساعت کار",
  closed: "روزهای تعطیل",
  instagram: "لینک اینستاگرام",
  bale: "لینک بله",
  album: "آلبوم",
  alt: "متن جایگزین",

  consent: "رضایت کتبی انتشار قبل و بعد دریافت شده است",
  excerpt: "خلاصه",
  category: "دسته‌بندی",
  date: "تاریخ",
  read: "زمان مطالعه (دقیقه)",
  body: "متن مقاله",
  round: "گرد",
  rectangle: "مستطیلی",
  cateye: "گربه‌ای",
  aviator: "خلبانی",
  hexagon: "شش‌ضلعی",
  panto: "پانتو",
  status: "وضعیت",
  note: "یادداشت داخلی",
  slug: "شناسه انگلیسی صفحه جدید",
};
type Data = {
  catalog: Catalog;
  version: number;
  tickets: Ticket[];
  history: { id: number; label: string; created: number }[];
};
type Section = keyof typeof nav;
type Row = Record<string, unknown>;
const date = (t: number) =>
  new Date(t).toLocaleString("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
  });
const sections = Object.keys(nav) as Section[];
export default function Desk() {
  const [data, setData] = useState<Data | null>(null),
    [busy, setBusy] = useState(false),
    [message, notify] = useState(""),
    [section, select] = useState<Section>("home"),
    [query, search] = useState(""),
    [filter, setFilter] = useState("");
  const [edit, open] = useState<{
    item: Row;
    index: number;
    copy: boolean;
  } | null>(null);
  const modal = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    fetch("/api/desk")
      .then((r) => (r.ok ? r.json() : null))
      .then(setData)
      .catch(() => notify("ارتباط برقرار نشد"));
  }, []);
  useEffect(() => {
    if (edit) modal.current?.showModal();
    else modal.current?.close();
  }, [edit]);
  async function send(payload?: Row) {
    setBusy(true);
    notify("");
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
          open(null);
          setData(null);
        }
        notify(value.error);
        return;
      }
      open(null);
      setData(value.catalog ? value : null);
      notify(
        payload?.action === "login" || payload?.action === "logout"
          ? ""
          : payload
            ? "تغییرات ذخیره شد."
            : "اطلاعات به‌روز شد.",
      );
    } catch {
      notify("اتصال به سرور برقرار نشد. دوباره تلاش کنید.");
    } finally {
      setBusy(false);
    }
  }
  if (!data)
    return (
      <div className={s.wrap}>
        <form
          className={s.login}
          onSubmit={(e) => {
            e.preventDefault();
            send({
              action: "login",
              password: new FormData(e.currentTarget).get("pass"),
            });
          }}
        >
          <Glasses size={44} />
          <h1>مدیریت ساهور</h1>
          <label>
            رمز عبور
            <input
              required
              name="pass"
              type="password"
              dir="ltr"
              autoComplete="current-password"
            />
          </label>
          <button disabled={busy}>ورود به پنل</button>
          <p role="status">{message}</p>
        </form>
      </div>
    );
  function go(k: Section) {
    select(k);
    search("");
    setFilter("");
    notify("");
  }
  const ticket = section === "orders" || section === "bookings";
  const group =
    section === "history"
      ? [...data.history, { id: 0, label: "نسخه اولیه", created: 0 }]
      : ticket
        ? data.tickets.filter((t) => t.kind === section)
        : section === "home"
          ? []
          : data.catalog[section];
  const rows: Row[] = (Array.isArray(group) ? group : [group]).map((row) => ({
    ...row,
  }));
  const visible = rows
    .map((row, index) => ({ row, index }))
    .filter(
      ({ row }) =>
        (!filter || row.status === filter) &&
        JSON.stringify(row).toLowerCase().includes(query.trim().toLowerCase()),
    );
  function editor(row: Row, index: number, copy = false) {
    const item: Row = { ...row };
    if (section === "products")
      Object.assign(item, {
        oldPrice: row.oldPrice || 0,
        isNew: !!row.isNew,
        bestSeller: !!row.bestSeller,
      });
    if (section === "gallery") item.consent = copy ? false : !!row.consent;
    if (copy && section !== "gallery") item.slug = "";
    notify("");
    open({ item, index, copy });
  }
  const change = (key: string, value: unknown) =>
    edit && open({ ...edit, item: { ...edit.item, [key]: value } });
  const stats = {
    orders: data.tickets.filter(
      (t) => t.kind === "orders" && t.status === "جدید",
    ).length,
    bookings: data.tickets.filter(
      (t) => t.kind === "bookings" && t.status === "جدید",
    ).length,
    products: data.catalog.products.filter((p) => !p.inStock).length,
    gallery: data.catalog.gallery.length,
  };
  return (
    <div className={s.wrap}>
      <div className={s.frame}>
        <nav>
          <strong>
            <Glasses /> ساهور
          </strong>
          {sections.map((k) => {
            const [label, Icon] = nav[k];
            return (
              <button
                key={k}
                aria-current={section === k}
                onClick={() => go(k)}
              >
                <Icon size={18} />
                {label}
              </button>
            );
          })}
          <button disabled={busy} onClick={() => send({ action: "logout" })}>
            <LogOut size={18} />
            خروج
          </button>
        </nav>
        <section>
          <header>
            <h1>{nav[section][0]}</h1>
            <button disabled={busy} onClick={() => send()}>
              <RefreshCw size={16} />
              بازخوانی
            </button>
          </header>
          {!edit && <p role="status">{message}</p>}
          {section === "home" ? (
            <>
              <div className={s.stats}>
                {(["orders", "bookings", "products", "gallery"] as const).map(
                  (k, i) => (
                    <button
                      key={k}
                      onClick={() => {
                        go(k);
                        if (i < 2) setFilter("جدید");
                      }}
                    >
                      <ArrowUpLeft size={18} />
                      <b>{faNum(stats[k])}</b>
                      {
                        [
                          "سفارش جدید",
                          "نوبت جدید",
                          "محصول ناموجود",
                          "تصویر منتشرشده",
                        ][i]
                      }
                    </button>
                  ),
                )}
              </div>
              <h2>آخرین درخواست‌ها</h2>
              {data.tickets.length === 0 && (
                <p>هنوز سفارشی یا نوبتی ثبت نشده است.</p>
              )}
              {data.tickets.slice(0, 8).map((t) => (
                <button
                  className={s.row}
                  key={t.id}
                  onClick={() => {
                    go(t.kind);
                    search(t.id);
                  }}
                >
                  <b>{t.name}</b>
                  {nav[t.kind][0]} · {date(t.created)}
                  <small>{t.status}</small>
                </button>
              ))}
              <h2>آخرین تغییر محتوا</h2>
              <p>
                {data.history[0]?.label || "نسخه اولیه"} · نسخه{" "}
                {faNum(data.version)}
              </p>
            </>
          ) : (
            <>
              {section === "prices" && (
                <p>
                  قیمت پایه هر فرم به تومان است. جنس و عدسی جداگانه محاسبه
                  می‌شوند.
                </p>
              )}
              {ticket && (
                <p>درخواست‌های ثبت‌شده در سایت · پرداخت آنلاین فعال نیست.</p>
              )}
              {Array.isArray(group) && (
                <div className={s.tools}>
                  <Search size={20} />
                  <input
                    aria-label="جست‌وجو"
                    placeholder="جست‌وجو…"
                    value={query}
                    onChange={(e) => search(e.target.value)}
                  />
                  {ticket && (
                    <select
                      aria-label="وضعیت"
                      value={filter}
                      onChange={(e) => setFilter(e.target.value)}
                    >
                      <option value="">همه وضعیت‌ها</option>
                      {statuses[section].map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  )}
                  <small>{faNum(visible.length)} مورد</small>
                </div>
              )}
              {!visible.length && <p>موردی پیدا نشد.</p>}
              {visible.map(({ row: r, index }) => (
                <div className={s.row} key={index}>
                  {section === "gallery" && (
                    <span
                      className={s.thumb}
                      style={{ backgroundImage: 'url("' + r.photo + '")' }}
                    />
                  )}
                  <div>
                    <b>
                      {String(r.title || r.name || r.label || nav[section][0])}
                    </b>
                    <p>
                      {ticket
                        ? r.id +
                          " · " +
                          r.phone +
                          " · " +
                          (r.slot || date(Number(r.created)))
                        : section === "products"
                          ? toman(Number(r.price))
                          : r.created
                            ? date(Number(r.created))
                            : String(r.slug || r.desc || r.alt || "")}
                    </p>
                  </div>
                  {ticket && <small>{String(r.status)}</small>}
                  {section === "products" && (
                    <small>{r.inStock ? "موجود" : "ناموجود"}</small>
                  )}
                  {section === "history" ? (
                    <button
                      disabled={busy}
                      onClick={() =>
                        confirm("تمام محتوای سایت به این نسخه برگردد؟") &&
                        send({ action: "restore", id: r.id })
                      }
                    >
                      بازگردانی
                    </button>
                  ) : (
                    <>
                      {["products", "gallery", "posts"].includes(section) && (
                        <button onClick={() => editor(r, index, true)}>
                          ساخت مشابه
                        </button>
                      )}
                      <button onClick={() => editor(r, index)}>
                        {ticket ? "پیگیری" : "ویرایش"}
                      </button>
                    </>
                  )}
                </div>
              ))}
            </>
          )}
        </section>
      </div>
      <dialog ref={modal} onCancel={() => open(null)}>
        {edit && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send({
                action: ticket ? "ticket" : edit.copy ? "copy" : "save",
                section,
                index: edit.index,
                item: edit.item,
                slug: edit.item.slug,
                id: edit.item.id,
                status: edit.item.status,
                note: edit.item.note,
              });
            }}
          >
            <header>
              <h2>{edit.copy ? "ساخت مشابه" : nav[section][0]}</h2>
              <button type="button" onClick={() => open(null)}>
                بستن
              </button>
            </header>
            {ticket && (
              <p className={s.detail}>
                {[
                  edit.item.name,
                  edit.item.phone,
                  edit.item.slot,
                  edit.item.details,
                ]
                  .filter(Boolean)
                  .join("\n")}
              </p>
            )}
            {edit.copy && section === "products" && (
              <p>فرم، تصویر و دسته از کالای انتخابی گرفته می‌شود.</p>
            )}
            {section === "gallery" && (
              <label>
                عکس آلبوم · حداکثر ۶ مگابایت
                <input
                  type="file"
                  accept="image/png,image/webp,image/jpeg"
                  disabled={busy}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    if (file.size > 6291456)
                      return notify("حداکثر حجم مجاز ۶ مگابایت است.");
                    setBusy(true);
                    try {
                      const r = await fetch("/api/desk", {
                        method: "PUT",
                        body: file,
                      });
                      const result = await r.json();
                      if (!r.ok) return notify(result.error);
                      change("photo", result.photo);
                      notify(
                        "عکس آماده است. برای انتشار، تغییرات را ذخیره کنید.",
                      );
                    } catch {
                      notify("بارگذاری انجام نشد.");
                    } finally {
                      setBusy(false);
                    }
                  }}
                />
              </label>
            )}
            {Object.entries(edit.item)
              .filter(([k]) =>
                ticket
                  ? ["note", "status"].includes(k)
                  : fields[k] &&
                    (k !== "slug" || edit.copy) &&
                    (k !== "category" || section === "posts"),
              )
              .map(([k, v]) => {
                const text = String(v);
                if (k === "body")
                  return (
                    <div key={k}>
                      {(v as { p: string; h?: string }[]).map(
                        (block, i, all) => (
                          <label key={i}>
                            بند {faNum(i + 1)}
                            <input
                              placeholder="میان‌تیتر"
                              value={block.h || ""}
                              onChange={(e) =>
                                change(
                                  k,
                                  all.map((b, j) =>
                                    j === i ? { ...b, h: e.target.value } : b,
                                  ),
                                )
                              }
                            />
                            <textarea
                              required
                              value={block.p}
                              onChange={(e) =>
                                change(
                                  k,
                                  all.map((b, j) =>
                                    j === i ? { ...b, p: e.target.value } : b,
                                  ),
                                )
                              }
                            />
                            <button
                              type="button"
                              disabled={all.length === 1}
                              onClick={() =>
                                change(
                                  k,
                                  all.filter((_, j) => i !== j),
                                )
                              }
                            >
                              حذف بند
                            </button>
                          </label>
                        ),
                      )}
                      <button
                        type="button"
                        onClick={() => change(k, [...(v as Row[]), { p: "" }])}
                      >
                        افزودن بند
                      </button>
                    </div>
                  );
                return (
                  <label key={k}>
                    {fields[k]}
                    {typeof v === "boolean" ? (
                      <input
                        type="checkbox"
                        checked={v}
                        onChange={(e) => change(k, e.target.checked)}
                      />
                    ) : k === "album" || k === "status" ? (
                      <select
                        value={text}
                        onChange={(e) => change(k, e.target.value)}
                      >
                        {k === "album"
                          ? ALBUMS.map((a) => (
                              <option key={a.id} value={a.id}>
                                {a.fa}
                              </option>
                            ))
                          : statuses[edit.item.kind as Ticket["kind"]].map(
                              (x) => <option key={x}>{x}</option>,
                            )}
                      </select>
                    ) : [
                        "story",
                        "range",
                        "intro",
                        "desc",
                        "note",
                        "description",
                        "excerpt",
                        "advice",
                      ].includes(k) ? (
                      <textarea
                        required={k !== "note"}
                        value={text}
                        onChange={(e) => change(k, e.target.value)}
                      />
                    ) : (
                      <input
                        required
                        type={typeof v === "number" ? "number" : "text"}
                        value={text}
                        onChange={(e) =>
                          change(
                            k,
                            typeof v === "number"
                              ? Number(e.target.value)
                              : e.target.value,
                          )
                        }
                      />
                    )}
                  </label>
                );
              })}
            <p role="alert">{message}</p>
            <button disabled={busy}>ذخیره تغییرات</button>
            {section === "gallery" && !edit.copy && rows.length > 1 && (
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  confirm("تصویر از آلبوم حذف شود؟") &&
                  send({
                    action: "delete",
                    section,
                    index: edit.index,
                    item: edit.item,
                  })
                }
              >
                حذف از آلبوم
              </button>
            )}
          </form>
        )}
      </dialog>
    </div>
  );
}
