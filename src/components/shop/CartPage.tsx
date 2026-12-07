"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, Upload } from "lucide-react";
import { cartTotal, useHydrated, useShop } from "@/lib/store";
import { faNum, toman } from "@/lib/format";
import { InteriorHeading } from "@/components/ui/InteriorHeading";
import interior from "@/components/ui/interior.module.css";
import glass from "@/components/ui/optical-glass.module.css";
import { CartItemThumb } from "./CartDrawer";
import styles from "./checkout.module.css";

export function CartPage() {
  const hydrated = useHydrated();
  const { cart, setQty, remove, clear } = useShop();
  const [placed, setPlaced] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", city: "مشهد", address: "", postal: "" });
  const [rx, setRx] = useState<string | null>(null);
  const [error, setError] = useState("");
  const total = cartTotal(cart);
  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((fields) => ({ ...fields, [key]: event.target.value }));

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const phone = form.phone.trim().replace(/[۰-۹]/g, (char) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(char)));
    if (!form.name.trim() || !form.address.trim()) return setError("نام و آدرس را کامل کنید.");
    if (!/^09\d{9}$/.test(phone)) return setError("شماره موبایل معتبر نیست.");
    setError("");
    // The current checkout only simulates order submission in the browser.
    const code = `MO-${Math.floor(100000 + Math.random() * 900000)}`;
    clear();
    setPlaced(code);
  }

  return (
    <div className={interior.page}>
      <div className={interior.shell}>
        <InteriorHeading title={placed ? "درخواست آزمایشی ثبت شد" : "سبد خرید"} art={placed ? <CheckCircle2 strokeWidth={1.2} /> : <ShoppingBag strokeWidth={1.2} />}>
          {placed && <Link href="/shop" className={interior.primary}>ادامهٔ خرید</Link>}
        </InteriorHeading>
        {placed ? (
          <div className={`${interior.empty} ${glass.glass}`} role="status">
            <div><p>کد پیگیری آزمایشی <strong dir="ltr">{placed}</strong></p><p>در این نسخه اطلاعات و نسخهٔ انتخاب‌شده به فروشگاه ارسال نمی‌شود.</p></div>
          </div>
        ) : !hydrated ? (
          <div className={interior.placeholder} role="status" aria-label="در حال بارگذاری سبد خرید" />
        ) : cart.length === 0 ? (
          <div className={`${interior.empty} ${glass.glass}`}>
            <div>
              <ShoppingBag size={36} strokeWidth={1.4} aria-hidden="true" />
              <p>سبد خرید شما خالی است.</p>
              <div className={interior.heroLinks}>
                <Link href="/shop" className={interior.primary}>فروشگاه</Link>
                <Link href="/configurator" className={interior.secondary}>طراحی سه‌بعدی</Link>
              </div>
            </div>
          </div>
        ) : (
          <div className={styles.checkout}>
            <section aria-labelledby="cart-items">
              <h2 id="cart-items" className={interior.sectionTitle}>کالاهای سبد</h2>
              <ul className={styles.items}>
                {cart.map((item) => (
                  <li key={item.key} className={`${styles.item} ${interior.panel}`}>
                    <div className={styles.photo}><CartItemThumb item={item} /></div>
                    <div className={styles.itemCopy}>
                      {item.slug ? <Link href={`/shop/${item.slug}`}>{item.name}</Link> : <strong>{item.name}</strong>}
                      {item.note && <p>{item.note}</p>}
                      <p>{toman(item.price)}</p>
                    </div>
                    <div className={styles.controls}>
                      <div className={styles.quantity} role="group" aria-label={`تعداد ${item.name}`}>
                        <button type="button" onClick={() => setQty(item.key, item.qty + 1)} aria-label="افزایش"><Plus size={16} aria-hidden="true" /></button>
                        <span>{faNum(item.qty)}</span>
                        <button type="button" onClick={() => setQty(item.key, item.qty - 1)} aria-label="کاهش"><Minus size={16} aria-hidden="true" /></button>
                      </div>
                      <button type="button" onClick={() => remove(item.key)} className={styles.remove} aria-label={`حذف ${item.name}`}><Trash2 size={17} aria-hidden="true" /></button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
            <form onSubmit={submit} className={`${styles.form} ${interior.panel}`} noValidate>
              <h2>اطلاعات ارسال</h2>
              <label>نام و نام خانوادگی<input value={form.name} onChange={set("name")} autoComplete="name" className="field" /></label>
              <label>شماره موبایل<input value={form.phone} onChange={set("phone")} autoComplete="tel" dir="ltr" inputMode="tel" className="field text-right" /></label>
              <div className={styles.fieldPair}>
                <label>شهر<input value={form.city} onChange={set("city")} autoComplete="address-level2" className="field" /></label>
                <label>کد پستی<input value={form.postal} onChange={set("postal")} dir="ltr" autoComplete="postal-code" inputMode="numeric" className="field text-right" /></label>
              </div>
              <label>آدرس کامل<textarea value={form.address} onChange={set("address")} rows={3} autoComplete="street-address" className="field resize-none" /></label>
              <label className={styles.upload}>
                <Upload size={19} aria-hidden="true" />
                <span>{rx ?? "انتخاب فایل نسخه (اختیاری)"}</span>
                <input type="file" accept="image/*,.pdf" className="sr-only" onChange={(event) => setRx(event.target.files?.[0]?.name ?? null)} />
              </label>
              <dl className={styles.totals}>
                <div><dt>جمع کالاها</dt><dd>{toman(total)}</dd></div>
                <div><dt>ارسال</dt><dd>پس از هماهنگی</dd></div>
                <div><dt>جمع سفارش</dt><dd>{toman(total)}</dd></div>
              </dl>
              {error && <p className="text-sm text-ember" role="alert">{error}</p>}
              <button type="submit" className={interior.primary}>ثبت درخواست آزمایشی</button>
              <p className={styles.demo}>در این نسخه اطلاعات فقط در مرورگر پردازش می‌شود. پرداخت و ارسال سفارش آزمایشی‌اند.</p>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
