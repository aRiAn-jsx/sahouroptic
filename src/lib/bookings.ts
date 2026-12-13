"use client";

/**
 * Booking store — a browser-side stand-in for the booking API.
 * It implements the real rules (statuses, slot holds, same-day reschedule
 * cutoff, SMS on every transition) so the flow can be reviewed end to end;
 * the backend phase replaces persistence, payment and SMS sending.
 */
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { BOOKING, SERVICES, SMS_TEMPLATES, type BookingStatus, type ServiceId } from "./content";
import { faNum } from "./format";

export interface SmsLog {
  at: number;
  kind: keyof typeof SMS_TEMPLATES;
  to: string;
  text: string;
}

export interface Booking {
  secret?: string;
  code: string;
  service: ServiceId;
  name: string;
  phone: string;
  date: string; // YYYY-MM-DD (local)
  time: string; // HH:MM
  status: BookingStatus;
  fee: number;
  note?: string;
  reschedules: number;
  createdAt: number;
  history: { at: number; status: BookingStatus; note: string }[];
  sms: SmsLog[];
}

/* ------------------------------------------------------------------ */
/* dates                                                                */
/* ------------------------------------------------------------------ */

export const toLocalDate = (iso: string, time = "00:00") => {
  const [y, m, d] = iso.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  return new Date(y, m - 1, d, hh, mm);
};

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function fmtDate(isoDate: string, withWeekday = true) {
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    weekday: withWeekday ? "long" : undefined,
    day: "numeric",
    month: "long",
  }).format(toLocalDate(isoDate));
}

export const fmtTime = (t: string) => faNum(t);

export interface DayOption {
  iso: string;
  weekday: string;
  day: string;
  month: string;
}

/** the next bookable days, today included, skipping closed weekdays */
export function bookableDays(now = new Date()): DayOption[] {
  const out: DayOption[] = [];
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  for (let i = 0; out.length < BOOKING.daysAhead && i < 30; i++) {
    if (!BOOKING.closedWeekdays.includes(d.getDay())) {
      const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("fa-IR-u-ca-persian", o).format(d);
      out.push({ iso: iso(d), weekday: f({ weekday: "long" }), day: f({ day: "numeric" }), month: f({ month: "long" }) });
    }
    d.setDate(d.getDate() + 1);
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* rules                                                                */
/* ------------------------------------------------------------------ */

const ACTIVE: BookingStatus[] = ["pending_payment", "paid", "confirmed", "rescheduled"];

export function rescheduleDeadline(b: Booking) {
  return new Date(toLocalDate(b.date, b.time).getTime() - BOOKING.rescheduleCutoffHours * 3600_000);
}

export function canReschedule(b: Booking, now = new Date()): { ok: boolean; reason?: string } {
  if (!["paid", "confirmed", "rescheduled"].includes(b.status))
    return { ok: false, reason: "فقط نوبت‌های پرداخت‌شده قابل جابجایی هستند." };
  if (b.reschedules >= BOOKING.maxReschedules)
    return { ok: false, reason: `حداکثر ${faNum(BOOKING.maxReschedules)} بار جابجایی مجاز است.` };
  if (now >= rescheduleDeadline(b))
    return { ok: false, reason: `مهلت جابجایی (${faNum(BOOKING.rescheduleCutoffHours)} ساعت پیش از نوبت) گذشته است.` };
  return { ok: true };
}

export function canCancel(b: Booking, now = new Date()) {
  return ACTIVE.includes(b.status) && now < toLocalDate(b.date, b.time);
}

export const serviceTitle = (id: ServiceId) => SERVICES.find((s) => s.id === id)?.title ?? id;

function render(kind: keyof typeof SMS_TEMPLATES, b: Booking) {
  return SMS_TEMPLATES[kind]
    .replace("{name}", b.name)
    .replace("{date}", fmtDate(b.date, false))
    .replace("{time}", fmtTime(b.time))
    .replace("{code}", b.code);
}

const newCode = () => `${Math.floor(100000 + Math.random() * 900000)}`;

/* ------------------------------------------------------------------ */
/* store                                                                */
/* ------------------------------------------------------------------ */

interface BookingState {
  bookings: Booking[];
  create: (input: Pick<Booking, "service" | "name" | "phone" | "date" | "time" | "note">) => Booking;
  pay: (code: string, success: boolean) => Booking | undefined;
  reschedule: (code: string, date: string, time: string) => { ok: boolean; reason?: string };
  cancel: (code: string) => void;
  find: (phone: string, code: string) => Booking | undefined;
}

const sms = (b: Booking, kind: keyof typeof SMS_TEMPLATES): SmsLog => ({ at: Date.now(), kind, to: b.phone, text: render(kind, b) });

export const useBookings = create<BookingState>()(
  persist(
    (set, get) => ({
      bookings: [],
      create: (input) => {
        const b: Booking = {
          ...input,
          code: newCode(),
          secret: crypto.randomUUID(),
          status: "pending_payment",
          fee: BOOKING.fee,
          reschedules: 0,
          createdAt: Date.now(),
          history: [{ at: Date.now(), status: "pending_payment", note: "رزرو ثبت شد؛ در انتظار پرداخت" }],
          sms: [],
        };
        set((s) => ({ bookings: [...s.bookings, b] }));
        return b;
      },
      pay: (code, success) => {
        let out: Booking | undefined;
        set((s) => ({
          bookings: s.bookings.map((b) => {
            if (b.code !== code) return b;
            if (!success) {
              out = { ...b, status: "cancelled", history: [...b.history, { at: Date.now(), status: "cancelled", note: "پرداخت ناموفق؛ اسلات آزاد شد" }] };
              return out;
            }
            const paid: Booking = {
              ...b,
              status: "confirmed",
              history: [
                ...b.history,
                { at: Date.now(), status: "paid", note: "هزینه‌ی رزرو پرداخت شد" },
                { at: Date.now(), status: "confirmed", note: "نوبت به‌صورت خودکار تأیید شد" },
              ],
            };
            paid.sms = [...b.sms, sms(paid, "created"), sms(paid, "confirmed")];
            out = paid;
            return paid;
          }),
        }));
        return out;
      },
      reschedule: (code, date, time) => {
        const b = get().bookings.find((x) => x.code === code);
        if (!b) return { ok: false, reason: "نوبت پیدا نشد." };
        const rule = canReschedule(b);
        if (!rule.ok) return rule;
        if (isTaken(get().bookings, date, time, code)) return { ok: false, reason: "این زمان پر شده است." };
        set((s) => ({
          bookings: s.bookings.map((x) => {
            if (x.code !== code) return x;
            const moved: Booking = {
              ...x,
              date,
              time,
              status: "rescheduled",
              reschedules: x.reschedules + 1,
              history: [...x.history, { at: Date.now(), status: "rescheduled", note: `جابجایی از ${fmtDate(x.date, false)} ${fmtTime(x.time)}` }],
            };
            moved.sms = [...x.sms, sms(moved, "rescheduled")];
            return moved;
          }),
        }));
        return { ok: true };
      },
      cancel: (code) =>
        set((s) => ({
          bookings: s.bookings.map((x) => {
            if (x.code !== code) return x;
            const c: Booking = { ...x, status: "cancelled", history: [...x.history, { at: Date.now(), status: "cancelled", note: "لغو توسط مراجع" }] };
            c.sms = [...x.sms, sms(c, "cancelled")];
            return c;
          }),
        })),
      find: (phone, code) => get().bookings.find((b) => b.phone === normalizePhone(phone) && b.code === toLatin(code.trim())),
    }),
    { name: "mashahir-bookings" },
  ),
);

export const toLatin = (s: string) => s.replace(/[۰-۹]/g, (c) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(c)));
export const normalizePhone = (s: string) => toLatin(s).replace(/\D/g, "");

/** a slot is taken by any active booking; unpaid ones only while their hold lasts */
export function isTaken(bookings: Booking[], date: string, time: string, exceptCode?: string, now = Date.now()) {
  return bookings.some(
    (b) =>
      b.code !== exceptCode &&
      b.date === date &&
      b.time === time &&
      ACTIVE.includes(b.status) &&
      (b.status !== "pending_payment" || now - b.createdAt < BOOKING.holdMinutes * 60_000),
  );
}

/** past slots of today are not bookable */
export function isPast(date: string, time: string, now = new Date()) {
  return toLocalDate(date, time) <= now;
}

export async function syncBooking(booking:Booking,action:"create"|"move"|"cancel"){
 if(!booking.secret)return
 try{
 const res=await fetch("/api/requests",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...booking,kind:"bookings",action})})
 if(!res.ok)return String((await res.json()).error)
 }catch{return "ارتباط با سرور برقرار نشد."}
}
