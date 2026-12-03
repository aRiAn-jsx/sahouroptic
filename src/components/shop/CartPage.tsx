"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, Minus, Plus, Trash2, Upload } from "lucide-react";
import { cartTotal, useHydrated, useShop } from "@/lib/store";
import { faNum, toman } from "@/lib/format";
import { CartItemThumb } from "./CartDrawer";

export function CartPage() {
  const hydrated = useHydrated();
  const { cart, setQty, remove, clear } = useShop();
  const [placed, setPlaced] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", city: "مشهد", address: "", postal: "" });
  const [rx, setRx] = useState<string | null>(null);
  const [error, setError] = useState("");

  if (!hydrated) return <div className="min-h-[60svh]" />;

  if (placed)
    return (
      <div className="mx-auto flex min-h-[70svh] max-w-xl flex-col items-center justify-center px-5 pt-28 text-center">
        <CheckCircle2 className="size-16 text-mint" strokeWidth={1.3} />
        <h1 className="mt-6 text-3xl font-black">درخواست سفارش ثبت شد</h1>
        <p className="mt-4 leading-8 text-mute">
          کد پیگیری: <b className="font-latin text-fg">{placed}</b>
          <br />
          همکاران ما برای تأیید و هماهنگی پرداخت با شما تماس می‌گیرند.
        </p>
        <Link href="/shop" className="mt-8 rounded-full bg-fg px-7 py-3.5 font-black text-canvas">ادامه‌ی خرید</Link>
      </div>
    );

  const total = cartTotal(cart);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const phone = form.phone.replace(/[۰-۹]/g, (c) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(c)));
    if (!form.name || !form.address) return setError("نام و آدرس را کامل کنید.");
    if (!/^09\d{9}$/.test(phone)) return setError("شماره موبایل معتبر نیست.");
    setError("");
    // TODO: connect to the order API / payment gateway (Zarinpal, IDPay, …)
    const code = `MO-${Math.floor(100000 + Math.random() * 900000)}`;
    clear();
    setPlaced(code);
  };

  return (
    <div className="mx-auto max-w-7xl px-5 pt-32">
      <h1 className="text-4xl font-black">سبد خرید</h1>
      {cart.length === 0 ? (
        <div className="mt-10 grid h-72 place-items-center rounded-3xl border border-dashed border-line text-center text-mute">
          <div>
            <p>سبد خرید شما خالی است.</p>
            <div className="mt-6 flex justify-center gap-3">
              <Link href="/shop" className="rounded-full bg-fg px-6 py-3 font-black text-canvas">فروشگاه</Link>
              <Link href="/configurator" className="rounded-full border border-line px-6 py-3 font-bold text-fg">طراحی سه‌بعدی</Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-3">
            {cart.map((item) => (
              <div key={item.key} className="flex items-center gap-5 rounded-3xl border border-line bg-panel p-4">
                <div className="grid h-24 w-32 shrink-0 place-items-center rounded-2xl bg-preview p-3">
                  <CartItemThumb item={item} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{item.name}</p>
                  {item.note && <p className="mt-1 text-xs text-mute">{item.note}</p>}
                  <p className="mt-2 text-sm text-mute">{toman(item.price)}</p>
                </div>
                <div className="flex items-center gap-1 rounded-full border border-line">
                  <button className="p-2" onClick={() => setQty(item.key, item.qty + 1)} aria-label="افزایش"><Plus className="size-4" /></button>
                  <span className="w-6 text-center">{faNum(item.qty)}</span>
                  <button className="p-2" onClick={() => setQty(item.key, item.qty - 1)} aria-label="کاهش"><Minus className="size-4" /></button>
                </div>
                <button onClick={() => remove(item.key)} className="p-2 text-mute hover:text-ember" aria-label="حذف"><Trash2 className="size-4" /></button>
              </div>
            ))}
          </div>

          <form onSubmit={submit} className="h-fit space-y-4 rounded-3xl border border-line bg-panel p-6 lg:sticky lg:top-28" noValidate>
            <p className="text-lg font-black">اطلاعات ارسال</p>
            <input value={form.name} onChange={set("name")} placeholder="نام و نام خانوادگی" className="field" />
            <input value={form.phone} onChange={set("phone")} placeholder="موبایل" dir="ltr" inputMode="tel" className="field text-right" />
            <div className="grid grid-cols-2 gap-3">
              <input value={form.city} onChange={set("city")} placeholder="شهر" className="field" />
              <input value={form.postal} onChange={set("postal")} placeholder="کد پستی" dir="ltr" className="field text-right" />
            </div>
            <textarea value={form.address} onChange={set("address")} placeholder="آدرس کامل" rows={3} className="field resize-none" />
            <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-line p-4 text-sm text-mute transition hover:border-iris">
              <Upload className="size-5" />
              <span className="flex-1">{rx ?? "بارگذاری نسخه‌ی چشم (برای عینک طبی)"}</span>
              <input type="file" accept="image/*,.pdf" className="hidden" onChange={(e) => setRx(e.target.files?.[0]?.name ?? null)} />
            </label>
            <div className="space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex justify-between text-mute"><span>جمع کالاها</span><span>{toman(total)}</span></div>
              <div className="flex justify-between text-mute"><span>ارسال</span><span>پس از هماهنگی</span></div>
              <div className="flex justify-between pt-2 text-lg font-black"><span>مبلغ قابل پرداخت</span><span>{toman(total)}</span></div>
            </div>
            {error && <p className="text-sm text-ember">{error}</p>}
            <button type="submit" className="prism-bg w-full rounded-2xl py-4 font-black text-canvas">ثبت درخواست سفارش</button>
            <p className="text-center text-[11px] text-mute">پرداخت آنلاین فروشگاه به‌زودی فعال می‌شود؛ فعلاً برای هماهنگی پرداخت و ارسال با شما تماس می‌گیریم.</p>
          </form>
        </div>
      )}
    </div>
  );
}
