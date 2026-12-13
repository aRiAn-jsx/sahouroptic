"use client";

import { Check, Clock } from "lucide-react";
import { faNum, toman } from "@/lib/format";
import {
  INSTALLMENT_PROVIDERS,
  PAYMENT_METHODS,
  calculateInstallmentAmount,
  type PaymentMethodId,
} from "@/lib/paymentMethods";
import { SahourPayMark, SnappPayMark, TorobPayMark } from "./PaymentBrandLogos";

function ProviderMark({ id, size = "md" }: { id: PaymentMethodId; size?: "sm" | "md" }) {
  const cls = size === "sm" ? "size-9 rounded-lg" : "size-11 rounded-xl";
  if (id === "snapppay") return <SnappPayMark className={cls} />;
  if (id === "torobpay") return <TorobPayMark className={cls} />;
  return <SahourPayMark className={cls} />;
}

export function CheckoutPaymentMethods({
  total,
  selected,
  onSelect,
}: {
  total: number;
  selected: PaymentMethodId;
  onSelect: (id: PaymentMethodId) => void;
}) {
  const activeMethod = PAYMENT_METHODS.find((m) => m.id === "sahour-direct")!;

  return (
    <div role="group" aria-labelledby="checkout-payment-heading" className="space-y-3 border-t border-[#78997a]/30 pt-4">
      <h3 id="checkout-payment-heading" className="text-sm font-extrabold text-[#1f3326]">روش پرداخت</h3>

      {/* Active direct payment */}
      <button
        type="button"
        onClick={() => onSelect(activeMethod.id)}
        aria-pressed={selected === activeMethod.id}
        className={`flex w-full items-center gap-3 rounded-2xl border p-3.5 text-right transition ${
          selected === activeMethod.id
            ? "border-[#2f563e] bg-[#eef5f0]/80 shadow-[0_8px_20px_-14px_rgba(47,86,62,0.45)]"
            : "border-[#2d382e]/14 bg-white hover:border-[#2f563e]/40"
        }`}
      >
        <ProviderMark id={activeMethod.id} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-extrabold text-[#19281e]">{activeMethod.title}</span>
            <span
              className={`grid size-5 shrink-0 place-items-center rounded-full border transition ${
                selected === activeMethod.id
                  ? "border-[#2f563e] bg-[#2f563e] text-white"
                  : "border-[#2d382e]/25 bg-white"
              }`}
              aria-hidden="true"
            >
              {selected === activeMethod.id && <Check className="size-3" strokeWidth={3} />}
            </span>
          </div>
          <p className="mt-0.5 text-xs leading-5 text-[#516356]">{activeMethod.description}</p>
        </div>
      </button>

      {/* Installment Coming Soon Group */}
      <div className="space-y-2 pt-1">
        <div className="flex items-center justify-between text-xs text-[#57695c]">
          <span className="font-bold">پرداخت اعتباری و اقساطی</span>
          <span className="inline-flex items-center gap-1 font-semibold text-[#6b7556]">
            <Clock className="size-3" aria-hidden="true" />
            در حال فعال‌سازی
          </span>
        </div>

        <div className="grid gap-2">
          {INSTALLMENT_PROVIDERS.map((provider) => {
            const count = provider.installments ?? 4;
            const monthly = calculateInstallmentAmount(total, count);
            return (
              <div
                key={provider.id}
                role="button"
                aria-disabled="true"
                tabIndex={-1}
                className="relative flex items-center gap-3 rounded-2xl border border-[#2d382e]/12 bg-white/75 p-3.5 text-right select-none"
              >
                <ProviderMark id={provider.id} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-extrabold text-[#232f27]">
                      {provider.title}
                    </span>
                    <span className="shrink-0 whitespace-nowrap rounded-md border border-[#2f563e]/20 bg-[#f2f5f0] px-2 py-0.5 text-[11px] font-extrabold text-[#2f563e]">
                      به‌زودی
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-5 text-[#59685d] tabular-nums">
                    {monthly > 0
                      ? `${faNum(count)} قسط ماهانه ${toman(monthly)} · ${provider.feeNote}`
                      : `${provider.description} · ${provider.feeNote}`}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function ProductInstallmentPreview({ price }: { price: number }) {
  const monthly = calculateInstallmentAmount(price, 4);

  return (
    <div className="mt-5 rounded-2xl border border-[#2d382e]/12 bg-[#f7f8f5] p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-extrabold text-[#25362b]">پرداخت اقساطی بدون سود</p>
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2f563e]">
          <Clock className="size-3" aria-hidden="true" />
          به‌زودی
        </span>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {INSTALLMENT_PROVIDERS.map((provider) => (
          <div
            key={provider.id}
            className="flex items-center gap-2.5 rounded-xl border border-[#2d382e]/10 bg-white px-3 py-2.5"
          >
            <ProviderMark id={provider.id} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-extrabold text-[#1e2a22]">{provider.shortTitle}</span>
                <span className="text-[10px] font-bold text-[#667368]">به‌زودی</span>
              </div>
              <p className="mt-0.5 truncate text-[11px] text-[#57665b] tabular-nums">
                {faNum(provider.installments ?? 4)} قسط {toman(monthly)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DrawerInstallmentNotice({ total }: { total: number }) {
  const monthly = calculateInstallmentAmount(total, 4);

  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-[#2d382e]/10 bg-white/85 px-3 py-2.5">
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="flex shrink-0 items-center gap-1.5">
          <SnappPayMark className="size-8 rounded-lg" />
          <TorobPayMark className="size-8 rounded-lg" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs font-bold text-[#223026]">اسنپ‌پی و ترب‌پی</p>
          <p className="truncate text-[11px] text-[#5e6b61] tabular-nums">
            ۴ قسط {toman(monthly)}
          </p>
        </div>
      </div>
      <span className="shrink-0 whitespace-nowrap text-[11px] font-extrabold text-[#2f563e]">
        به‌زودی
      </span>
    </div>
  );
}
