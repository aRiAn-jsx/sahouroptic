"use client";

import Link from "next/link";
import { useCatalog } from "@/lib/useCatalog";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  CalendarClock,
  History,
  MessageSquareText,
  Repeat2,
  Search,
  XCircle,
} from "lucide-react";
import { BOOKING, BOOKING_STATUS } from "@/lib/content";
import {
  canCancel,
  canReschedule,
  fmtDate,
  fmtTime,
  rescheduleDeadline,
  syncBooking,
  useBookings,
  type Booking,
} from "@/lib/bookings";
import { faNum } from "@/lib/format";
import { useHydrated } from "@/lib/store";
import interior from "@/components/ui/interior.module.css";
import glass from "@/components/ui/optical-glass.module.css";
import { SlotPicker } from "./SlotPicker";

const TONE = {
  good: "bg-olive/15 text-iris",
  info: "bg-sage/40 text-fg",
  warn: "bg-sun/15 text-sun",
  bad: "bg-ember/12 text-ember",
};

export function ManageBooking() {
  const reducedMotion = useReducedMotion();
  const hydrated = useHydrated();
  const bookings = useBookings((s) => s.bookings);
  const find = useBookings((s) => s.find);
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [openCode, setOpenCode] = useState<string | null>(null);

  useEffect(() => {
    if (!hydrated) return;
    const secrets = useBookings
      .getState()
      .bookings.flatMap((b) =>
        b.secret && b.status !== "cancelled" ? [b.secret] : [],
      )
      .slice(-500);
    if (!secrets.length) return;
    fetch("/api/requests", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(secrets),
    })
      .then((r) => (r.ok ? r.json() : []))
      .then((cancelled: string[]) => {
        if (cancelled.length)
          useBookings.setState((state) => ({
            bookings: state.bookings.map((b) =>
              b.secret &&
              cancelled.includes(b.secret) &&
              b.status !== "cancelled"
                ? {
                    ...b,
                    status: "cancelled" as const,
                    history: [
                      ...b.history,
                      {
                        at: Date.now(),
                        status: "cancelled" as const,
                        note: "لغو توسط مجموعه",
                      },
                    ],
                  }
                : b,
            ),
          }));
      })
      .catch(() => setError("وضعیت نوبت‌ها به‌روز نشد."));
  }, [hydrated]);

  // bookings made on this device (the real site verifies the phone with a one-time code)
  const mine = hydrated
    ? [...bookings].filter((b) => b.status !== "pending_payment").reverse()
    : [];
  const current = bookings.find((b) => b.code === openCode);

  const lookup = (e: React.FormEvent) => {
    e.preventDefault();
    const b = find(phone, code);
    if (!b) return setError("نوبتی با این شماره و کد پیگیری پیدا نشد.");
    setError("");
    setOpenCode(b.code);
  };

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(260px,1fr)_minmax(0,2fr)]">
      <div className="space-y-6">
        <form
          onSubmit={lookup}
          className={`${interior.panel} grid gap-3 p-4 sm:p-6`}
        >
          <p className="flex items-center gap-2 font-black">
            <Search className="size-4 text-olive" /> پیگیری نوبت
          </p>
          <label className="grid gap-1 text-sm font-bold">
            شماره موبایل
            <input
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              dir="ltr"
              inputMode="tel"
              className="field text-right"
            />
          </label>
          <label className="grid gap-1 text-sm font-bold">
            کد پیگیری ۶ رقمی
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              dir="ltr"
              inputMode="numeric"
              className="field text-right"
            />
          </label>
          {error && (
            <p className="text-sm text-ember" role="alert">
              {error}
            </p>
          )}
          <button className={interior.primary}>جستجو</button>
        </form>

        {mine.length > 0 && (
          <div className={`${interior.panel} p-4`}>
            <p className="px-2 pb-3 text-sm font-bold">
              نوبت‌های ثبت‌شده در این دستگاه
            </p>
            <div className="space-y-2">
              {mine.map((b) => (
                <button
                  key={b.code}
                  onClick={() => setOpenCode(b.code)}
                  aria-pressed={openCode === b.code}
                  className={`w-full rounded-2xl border p-3 text-right transition ${openCode === b.code ? "border-olive bg-canvas" : "border-transparent hover:bg-canvas"}`}
                >
                  <span className="flex items-center justify-between">
                    <span className="text-sm font-bold">{fmtDate(b.date)}</span>
                    <StatusBadge b={b} />
                  </span>
                  <span className="mt-1 block text-xs text-mute">
                    ساعت {fmtTime(b.time)} · کد {faNum(b.code)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <AnimatePresence mode="wait">
        {current ? (
          <BookingCard key={current.code} booking={current} />
        ) : (
          <motion.div
            key="empty"
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`${interior.empty} ${glass.glass}`}
          >
            <div>
              <CalendarClock
                className="size-10"
                strokeWidth={1.3}
                aria-hidden="true"
              />
              <p>
                شماره موبایل و کد پیگیری را وارد کنید یا یکی از نوبت‌ها را
                انتخاب کنید.
              </p>
              <Link
                href="/booking"
                className="mt-5 inline-block text-fg underline underline-offset-4"
              >
                رزرو نوبت جدید
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StatusBadge({ b }: { b: Booking }) {
  const s = BOOKING_STATUS[b.status];
  return (
    <span
      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${TONE[s.tone]}`}
    >
      {s.fa}
    </span>
  );
}

function BookingCard({ booking }: { booking: Booking }) {
  const reducedMotion = useReducedMotion();
  const { services } = useCatalog();
  const reschedule = useBookings((s) => s.reschedule);
  const cancel = useBookings((s) => s.cancel);
  const [moving, setMoving] = useState(false);
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);

  const rule = canReschedule(booking);
  const deadline = rescheduleDeadline(booking);
  const deadlineText = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(deadline);

  const doMove = async () => {
    if (!date || !time)
      return setMsg({ ok: false, text: "زمان جدید را انتخاب کنید." });
    const failure = await syncBooking({ ...booking, date, time }, "move");
    if (failure) return setMsg({ ok: false, text: failure });
    const r = reschedule(booking.code, date, time);
    setMsg(
      r.ok
        ? {
            ok: true,
            text: "نوبت جابه‌جا شد. پیام نمونه در همین صفحه نمایش داده می‌شود.",
          }
        : { ok: false, text: r.reason ?? "خطا" },
    );
    if (r.ok) setMoving(false);
  };

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? undefined : { opacity: 0 }}
      className="space-y-5"
    >
      <div className={`${interior.panel} p-4 sm:p-7`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm text-mute">
              {services.find((s) => s.id === booking.service)?.title}
            </p>
            <p className="mt-2 text-3xl font-black">{fmtDate(booking.date)}</p>
            <p className="mt-1 text-lg text-sage">
              ساعت {fmtTime(booking.time)}
            </p>
          </div>
          <div className="text-left">
            <StatusBadge b={booking} />
            <p className="mt-3 text-xs text-mute">کد پیگیری</p>
            <p className="font-latin text-xl font-black tracking-[0.2em]">
              {booking.code}
            </p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            disabled={!rule.ok}
            onClick={() => {
              setMoving((m) => !m);
              setMsg(null);
            }}
            className="flex items-center gap-2 rounded-full bg-fg px-5 py-2.5 text-sm font-black text-canvas disabled:opacity-40"
          >
            <Repeat2 className="size-4" /> جابجایی زمان
          </button>
          {canCancel(booking) && (
            <button
              onClick={() => setConfirmCancel(true)}
              className="flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm font-bold"
            >
              <XCircle className="size-4" /> لغو نوبت
            </button>
          )}
        </div>
        <p className="mt-4 text-xs text-mute">
          {rule.ok
            ? `جابجایی تا ${deadlineText} ممکن است · ${faNum(BOOKING.maxReschedules - booking.reschedules)} بار دیگر`
            : rule.reason}
        </p>
      </div>

      {confirmCancel && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ember/40 bg-ember/8 p-4 text-sm">
          <span>
            نوبت لغو شود؟ شرایط استرداد هزینه‌ی رزرو طبق قوانین مجموعه است.
          </span>
          <span className="flex gap-2">
            <button
              onClick={async () => {
                const failure = await syncBooking(booking, "cancel");
                if (failure) return setMsg({ ok: false, text: failure });
                cancel(booking.code);
                setConfirmCancel(false);
              }}
              className="rounded-full bg-ember px-4 py-2 font-bold text-canvas"
            >
              بله، لغو شود
            </button>
            <button
              onClick={() => setConfirmCancel(false)}
              className="rounded-full border border-line px-4 py-2"
            >
              خیر
            </button>
          </span>
        </div>
      )}

      <AnimatePresence>
        {moving && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className={`${interior.panel} space-y-5 p-4 sm:p-6`}>
              <p className="font-black">زمان جدید را انتخاب کنید</p>
              <SlotPicker
                date={date}
                time={time}
                onChange={(d, t) => {
                  setDate(d);
                  setTime(t);
                }}
                exceptCode={booking.code}
              />
              <button
                onClick={doMove}
                className="prism-bg w-full rounded-2xl py-3.5 font-black"
              >
                ثبت جابجایی
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {msg && (
        <p className={`text-sm ${msg.ok ? "text-iris" : "text-ember"}`}>
          {msg.text}
        </p>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <div className={`${interior.panel} p-4 sm:p-6`}>
          <p className="mb-4 flex items-center gap-2 font-bold">
            <History className="size-4 text-olive" /> تاریخچه
          </p>
          <ol className="space-y-4 border-r border-line pr-4">
            {[...booking.history].reverse().map((h, i) => (
              <li key={i} className="relative">
                <span className="absolute -right-[21px] top-1.5 size-2.5 rounded-full bg-olive" />
                <p className="text-sm font-bold">
                  {BOOKING_STATUS[h.status].fa}
                </p>
                <p className="text-xs text-mute">{h.note}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className={`${interior.panel} p-4 sm:p-6`}>
          <p className="mb-4 flex items-center gap-2 font-bold">
            <MessageSquareText className="size-4 text-olive" /> پیامک‌های نمونه
          </p>
          <div className="space-y-2">
            {booking.sms.length === 0 && (
              <p className="text-sm text-mute">پیام نمونه‌ای ثبت نشده است.</p>
            )}
            {[...booking.sms].reverse().map((m, i) => (
              <p
                key={i}
                className="rounded-2xl rounded-tr-sm bg-olive/10 p-3 text-xs leading-6"
              >
                {m.text}
              </p>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
