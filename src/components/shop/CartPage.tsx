"use client";

import Link from "next/link";
import { useState } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { cartTotal, useHydrated, useShop } from "@/lib/store";
import { faNum, toman } from "@/lib/format";
import { InteriorHeading } from "@/components/ui/InteriorHeading";
import interior from "@/components/ui/interior.module.css";
import { getDefaultPaymentMethod, isPaymentMethodSelectable, type PaymentMethodId } from "@/lib/paymentMethods";
import { CartItemThumb } from "./CartDrawer";
import { CheckoutPaymentMethods } from "./PaymentMethodsPanel";
import styles from "./checkout.module.css";

export function CartPage() {
  const hydrated = useHydrated();
  const { cart, setQty, remove, clear } = useShop();
  const [placed, setPlaced] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", city: "مشهد", address: "", postal: "" });
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>(() => getDefaultPaymentMethod());
  const [busy,setBusy]=useState(false);
  const [error, setError] = useState("");
  const total = cartTotal(cart);
  const empty = hydrated && cart.length === 0 && !placed;
  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((fields) => ({ ...fields, [key]: event.target.value }));
  const selectPayment = (id: PaymentMethodId) => {
    if (isPaymentMethodSelectable(id)) setPaymentMethod(id);
  };

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const phone = form.phone.trim().replace(/[۰-۹]/g, (char) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(char)));
    if (!form.name.trim() || !form.address.trim()) return setError("نام و آدرس را کامل کنید.");
    if (!/^09\d{9}$/.test(phone)) return setError("شماره موبایل معتبر نیست.");
    setError("");
    if(busy)return;
    setBusy(true);
    try{
      const response=await fetch("/api/requests",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...form,phone,kind:"orders",cart})});
      const data=await response.json();
      if(!response.ok)return setError(data.error);
      clear();
      setPlaced(data.id);
    }catch{setError("اتصال برقرار نشد. دوباره تلاش کنید.");}finally{setBusy(false);}
  }

  return (
    <div className={interior.page}>
      <div className={interior.shell}>
        <InteriorHeading title={placed ? "درخواست ثبت شد" : "سبد خرید"}
          description={empty ? "سبد خرید شما خالی است." : undefined} photo="/images/hero/cart.webp">
          {placed && <Link href="/shop" className={interior.primary}>ادامهٔ خرید</Link>}
          {empty && (
            <>
              <Link href="/shop" className={interior.primary}>فروشگاه</Link>
              <Link href="/configurator" className={interior.secondary}>طراحی سه‌بعدی</Link>
            </>
          )}
        </InteriorHeading>
        {placed ? (
          <div className={`${interior.panel} ${styles.confirmation}`} role="status">
            <p>کد پیگیری <strong dir="ltr">{placed}</strong></p>
            <p>درخواست به ساهور رسید. برای هماهنگی ارسال و پرداخت با شما تماس می‌گیریم.</p>
          </div>
        ) : !hydrated ? (
          <p className="sr-only" role="status">در حال بارگذاری سبد خرید</p>
        ) : cart.length > 0 ? (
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
              <CheckoutPaymentMethods total={total} selected={paymentMethod} onSelect={selectPayment} />
              <dl className={styles.totals}>
                <div><dt>جمع کالاها</dt><dd>{toman(total)}</dd></div>
                <div><dt>ارسال</dt><dd>پس از هماهنگی</dd></div>
                <div><dt>جمع سفارش</dt><dd>{toman(total)}</dd></div>
              </dl>
              {error && <p className="text-sm text-ember" role="alert">{error}</p>}
              <button disabled={busy} type="submit" className={interior.primary}>ثبت درخواست</button>
              <p className={styles.demo}>با ثبت درخواست، اطلاعات تماس و نشانی برای فروشگاه ارسال می‌شود. هماهنگی نسخه و پرداخت تلفنی است و پرداخت اقساطی اسنپ‌پی و ترب‌پی به‌زودی فعال خواهد شد.</p>
            </form>
          </div>
        ) : null}
      </div>
    </div>
  );
}
