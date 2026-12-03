"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, CheckCircle2, ChevronLeft, ChevronRight, CreditCard, Lock, MessageSquareText, ShieldCheck } from "lucide-react";
import { BOOKING, SERVICES, SPECIALIST, type ServiceId } from "@/lib/content";
import { fmtDate, fmtTime, normalizePhone, serviceTitle, useBookings, type Booking } from "@/lib/bookings";
import { faNum, toman } from "@/lib/format";
import { SlotPicker } from "./SlotPicker";

const STEPS = ["خدمت", "زمان", "اطلاعات", "پرداخت"];

export function BookingWizard({ initialService }: { initialService?: ServiceId }) {
  const [step, setStep] = useState(initialService ? 1 : 0);
  const [service, setService] = useState<ServiceId>(initialService ?? SERVICES[0].id);
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState("");
  const [gateway, setGateway] = useState<Booking | null>(null);
  const [result, setResult] = useState<Booking | null>(null);
  const create = useBookings((s) => s.create);
  const pay = useBookings((s) => s.pay);

  const next = () => {
    setError("");
    if (step === 1 && (!date || !time)) return setError("روز و ساعت نوبت را انتخاب کنید.");
    if (step === 2) {
      if (name.trim().length < 3) return setError("نام و نام خانوادگی را کامل وارد کنید.");
      if (!/^09\d{9}$/.test(normalizePhone(phone))) return setError("شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.");
    }
    setStep((s) => s + 1);
  };

  const startPayment = () => {
    if (!agree) return setError("لطفاً قوانین رزرو را بپذیرید.");
    setError("");
    const b = create({ service, name: name.trim(), phone: normalizePhone(phone), date: date!, time: time!, note: note.trim() || undefined });
    setGateway(b);
  };

  const finishPayment = (ok: boolean) => {
    if (!gateway) return;
    const b = pay(gateway.code, ok);
    setGateway(null);
    if (ok && b) setResult(b);
    else {
      setError("پرداخت انجام نشد و نوبت آزاد شد. می‌توانید دوباره تلاش کنید.");
      setTime(null);
      setStep(1);
    }
  };

  if (result) return <Success booking={result} />;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <div className="rounded-[2rem] border border-line bg-canvas p-5 shadow-sm sm:p-8">
        {/* stepper */}
        <ol className="mb-8 flex items-center gap-2">
          {STEPS.map((s, i) => (
            <li key={s} className="flex flex-1 items-center gap-2">
              <button
                type="button"
                disabled={i > step}
                onClick={() => setStep(i)}
                className={`grid size-8 shrink-0 place-items-center rounded-full text-sm font-black transition ${
                  i < step ? "bg-olive text-canvas" : i === step ? "bg-fg text-canvas" : "bg-panel-2 text-mute"
                }`}
              >
                {i < step ? <Check className="size-4" /> : faNum(i + 1)}
              </button>
              <span className={`hidden text-sm sm:block ${i === step ? "font-bold" : "text-mute"}`}>{s}</span>
              {i < STEPS.length - 1 && <span className={`h-px flex-1 ${i < step ? "bg-olive" : "bg-line"}`} />}
            </li>
          ))}
        </ol>

        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }} transition={{ duration: 0.22 }}>
            {step === 0 && (
              <div className="grid gap-3 sm:grid-cols-2">
                {SERVICES.map((s) => (
                  <button
                    type="button"
                    key={s.id}
                    onClick={() => {
                      setService(s.id);
                      setStep(1);
                    }}
                    className={`rounded-2xl border p-5 text-right transition ${service === s.id ? "border-olive bg-olive/8" : "border-line hover:border-olive/40"}`}
                  >
                    <p className="font-black">{s.title}</p>
                    <p className="mt-2 text-sm leading-7 text-mute">{s.desc}</p>
                    <p className="mt-3 flex items-center justify-between text-xs">
                      <span className="rounded-full bg-olive/12 px-2.5 py-1 font-bold text-iris">ویزیت رایگان</span>
                      <span className="text-mute">حدود {faNum(s.minutes)} دقیقه</span>
                    </p>
                  </button>
                ))}
              </div>
            )}

            {step === 1 && (
              <SlotPicker
                date={date}
                time={time}
                onChange={(d, t) => {
                  setDate(d);
                  setTime(t);
                }}
              />
            )}

            {step === 2 && (
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-2 text-sm font-bold">
                  نام و نام خانوادگی
                  <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className="field font-normal" />
                </label>
                <label className="space-y-2 text-sm font-bold">
                  شماره موبایل
                  <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" dir="ltr" placeholder="09xxxxxxxxx" className="field text-right font-normal" />
                </label>
                <label className="space-y-2 text-sm font-bold sm:col-span-2">
                  توضیحات <span className="font-normal text-mute">(اختیاری)</span>
                  <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder="مثلاً سابقه‌ی عینک یا مشکل خاص" className="field resize-none font-normal" />
                </label>
                <p className="flex items-center gap-2 text-xs text-mute sm:col-span-2">
                  <MessageSquareText className="size-4 text-olive" /> کد پیگیری و یادآوری نوبت به همین شماره پیامک می‌شود.
                </p>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <dl className="divide-y divide-line rounded-2xl border border-line text-sm">
                  <Row k="خدمت" v={serviceTitle(service)} />
                  <Row k="زمان" v={`${fmtDate(date!)} — ساعت ${fmtTime(time!)}`} />
                  <Row k="مراجع" v={`${name} · ${faNum(normalizePhone(phone))}`} />
                  <Row k={`ویزیت ${SPECIALIST.name}`} v={<span className="font-black text-iris">رایگان</span>} />
                  <Row k="هزینه‌ی رزرو" v={<span className="font-black">{toman(BOOKING.fee)}</span>} />
                </dl>
                <p className="rounded-2xl bg-panel p-4 text-xs leading-6 text-mute">{BOOKING.policy}</p>
                <label className="flex cursor-pointer items-center gap-3 text-sm">
                  <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="size-4 accent-[#859163]" />
                  قوانین رزرو و جابجایی نوبت را می‌پذیرم.
                </label>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {error && <p className="mt-5 text-sm text-ember">{error}</p>}

        {step > 0 && (
          <div className="mt-8 flex gap-3">
            <button type="button" onClick={() => setStep((s) => s - 1)} className="grid size-13 place-items-center rounded-2xl border border-line" aria-label="مرحله قبل">
              <ChevronRight className="size-5" />
            </button>
            {step < 3 ? (
              <button type="button" onClick={next} className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-fg py-3.5 font-black text-canvas">
                ادامه <ChevronLeft className="size-5" />
              </button>
            ) : (
              <button type="button" onClick={startPayment} className="prism-bg flex flex-1 items-center justify-center gap-2 rounded-2xl py-3.5 font-black shadow-md shadow-olive/25">
                <CreditCard className="size-5" /> پرداخت {toman(BOOKING.fee)}
              </button>
            )}
          </div>
        )}
      </div>

      {/* summary */}
      <aside className="h-fit space-y-4 rounded-[2rem] border border-line bg-panel p-7 lg:sticky lg:top-28">
        <p className="font-latin text-xs text-sage">YOUR VISIT</p>
        <p className="text-xl font-black">{serviceTitle(service)}</p>
        <p className="text-sm text-mute">{date && time ? `${fmtDate(date)} — ساعت ${fmtTime(time)}` : "زمان هنوز انتخاب نشده"}</p>
        <div className="space-y-2 border-t border-canvas/15 pt-4 text-sm">
          <p className="flex justify-between"><span className="text-mute">ویزیت</span><span className="font-black text-sage">رایگان</span></p>
          <p className="flex justify-between"><span className="text-mute">هزینه‌ی رزرو</span><span className="font-black">{toman(BOOKING.fee)}</span></p>
        </div>
        <ul className="space-y-2 border-t border-line pt-4 text-xs text-mute">
          <li className="flex gap-2"><Check className="size-4 shrink-0 text-sage" /> جابجایی تا {faNum(BOOKING.rescheduleCutoffHours)} ساعت پیش از نوبت، همان روز</li>
          <li className="flex gap-2"><Check className="size-4 shrink-0 text-sage" /> پیامک ثبت، تأیید و یادآوری</li>
          <li className="flex gap-2"><Check className="size-4 shrink-0 text-sage" /> {SPECIALIST.title}، {SPECIALIST.name}</li>
        </ul>
        <Link href="/booking/manage" className="block pt-2 text-xs text-sage underline underline-offset-4">نوبت دارید؟ پیگیری یا جابجایی</Link>
      </aside>

      <AnimatePresence>{gateway && <MockGateway booking={gateway} onDone={finishPayment} />}</AnimatePresence>
    </div>
  );
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 p-4">
      <dt className="text-mute">{k}</dt>
      <dd className="text-left">{v}</dd>
    </div>
  );
}

/** stand-in for the bank redirect; the real gateway is wired in the backend phase */
function MockGateway({ booking, onDone }: { booking: Booking; onDone: (ok: boolean) => void }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[80] grid place-items-center bg-fg/50 p-5 backdrop-blur-sm">
      <motion.div initial={{ y: 20, scale: 0.97 }} animate={{ y: 0, scale: 1 }} className="w-full max-w-sm rounded-3xl bg-canvas p-7 shadow-2xl">
        <div className="mb-5 flex items-center justify-between">
          <p className="flex items-center gap-2 font-black"><Lock className="size-4 text-olive" /> درگاه پرداخت</p>
          <span className="rounded-full border border-dashed border-ember/60 px-2 py-0.5 text-[10px] text-ember">آزمایشی</span>
        </div>
        <p className="text-sm text-mute">پذیرنده: عینک ساهور</p>
        <p className="mt-1 text-sm text-mute">بابت: هزینه‌ی رزرو نوبت {faNum(booking.code)}</p>
        <p className="my-6 text-center text-3xl font-black">{toman(booking.fee)}</p>
        <p className="mb-6 rounded-2xl bg-panel p-3 text-xs leading-6 text-mute">
          این درگاه نمایشی است و پولی جابه‌جا نمی‌شود. در نسخه‌ی نهایی مراجع به درگاه بانکی منتقل می‌شود.
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => onDone(true)} className="prism-bg rounded-2xl py-3.5 font-black">پرداخت موفق</button>
          <button onClick={() => onDone(false)} className="rounded-2xl border border-line py-3.5 font-bold">انصراف</button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function Success({ booking }: { booking: Booking }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-2xl rounded-[2rem] border border-line bg-canvas p-8 text-center shadow-sm sm:p-12">
      <CheckCircle2 className="mx-auto size-16 text-olive" strokeWidth={1.3} />
      <h2 className="mt-5 text-3xl font-black">نوبت شما قطعی شد</h2>
      <p className="mt-3 text-mute">
        {serviceTitle(booking.service)} — {fmtDate(booking.date)}، ساعت {fmtTime(booking.time)}
      </p>
      <div className="mx-auto mt-8 inline-flex flex-col items-center rounded-2xl bg-panel px-8 py-4">
        <span className="text-xs text-mute">کد پیگیری</span>
        <span className="font-latin text-3xl font-black tracking-[0.3em]">{booking.code}</span>
      </div>
      <div className="mt-8 space-y-2 text-right">
        <p className="flex items-center gap-2 text-sm font-bold"><MessageSquareText className="size-4 text-olive" /> پیامک‌های ارسال‌شده</p>
        {booking.sms.map((m, i) => (
          <p key={i} className="rounded-2xl rounded-tr-sm bg-olive/10 p-3 text-sm leading-7">{m.text}</p>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/booking/manage" className="rounded-full bg-fg px-6 py-3.5 font-black text-canvas">
          مدیریت و جابجایی نوبت
        </Link>
        <Link href="/" className="rounded-full border border-line px-6 py-3.5 font-bold">بازگشت به خانه</Link>
      </div>
      <p className="mt-6 flex items-center justify-center gap-2 text-xs text-mute"><ShieldCheck className="size-4" /> پرداخت: {toman(booking.fee)} · ویزیت: رایگان</p>
    </motion.div>
  );
}
