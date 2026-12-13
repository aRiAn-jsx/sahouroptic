"use client";

import { useState } from "react";
import { ArrowUpLeft, Check, Clock3, Copy, MapPin, Phone } from "lucide-react";
import { SITE } from "@/lib/format";
import { BaladLogo, NeshanLogo } from "./MapBrandIcons";

export function StoreMap({
  title = "مراجعه حضوری به گالری ساهور",
  subtitle = "مشهد · بلوار احمدآباد",
  compact = false,
}: {
  title?: string;
  subtitle?: string;
  compact?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(SITE.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1360px]">
      {!compact && (
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold text-[#2f563e]">{subtitle}</p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1b1b19] sm:text-3xl">
              {title}
            </h2>
          </div>
          <a
            href={SITE.neshan}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#2f563e]/25 bg-white px-4 py-2 text-sm font-bold text-[#2f563e] transition hover:border-[#2f563e] hover:bg-[#e8f2eb]"
          >
            <NeshanLogo className="size-4.5" />
            مسیریابی مستقیم در نشان
            <ArrowUpLeft className="size-4" aria-hidden="true" />
          </a>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-12 lg:items-stretch">
        <div className="relative min-h-[340px] overflow-hidden rounded-[24px] border border-[#2d382e]/14 bg-[#e9ede6] shadow-[0_18px_40px_-24px_rgba(27,36,29,0.2)] lg:col-span-7 lg:min-h-[410px]">
          <iframe
            title="نقشهٔ موقعیت عینک ساهور مشهد — بلوار احمدآباد، خیابان محتشمی، پلاک ۳"
            src={SITE.osmEmbedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-full w-full min-h-[340px] border-0 lg:min-h-[410px]"
          />
          <div className="pointer-events-none absolute top-3 left-3 rounded-xl border border-[#2d382e]/12 bg-[#faf9f6]/92 px-3 py-1.5 text-xs font-semibold text-[#2a342d] shadow-sm backdrop-blur-md">
            <span dir="ltr" className="tabular-nums">
              {SITE.coordinates.lat.toFixed(4)}° N, {SITE.coordinates.lng.toFixed(4)}° E
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-6 rounded-[24px] border border-[#2d382e]/12 bg-white p-6 shadow-[0_18px_40px_-26px_rgba(27,36,29,0.18)] sm:p-7 lg:col-span-5">
          <div className="space-y-5">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-2xl bg-[#e9f2ec] text-[#2f563e]">
                <MapPin className="size-5" strokeWidth={1.8} aria-hidden="true" />
              </span>
              <div className="space-y-1.5">
                <p className="text-xs font-bold text-[#5d645a]">آدرس دقیق روی نقشه</p>
                <address className="text-base font-extrabold leading-7 not-italic text-[#1b1b19]">
                  {SITE.address}
                </address>
                <p className="text-xs leading-6 text-[#5d645a]">
                  مرکز تخصصی بینایی‌سنجی و گالری عینک ساهور — دسترسی آسان از بلوار احمدآباد و ایستگاه مترو قائم
                </p>
              </div>
            </div>

            <div className="grid gap-3 border-t border-[#2d382e]/10 pt-4 sm:grid-cols-2 lg:grid-cols-1">
              <div className="flex items-start gap-3">
                <Clock3 className="mt-0.5 size-4 shrink-0 text-[#2f563e]" aria-hidden="true" />
                <div className="text-sm">
                  <p className="font-bold text-[#1b1b19]">{SITE.hours}</p>
                  <p className="text-xs text-[#61675d]">{SITE.closed} تعطیل</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-[#2f563e]" aria-hidden="true" />
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-bold text-[#1b1b19]">
                  <a href={SITE.phoneHref} dir="ltr" className="transition hover:text-[#2f563e]">
                    {SITE.phone}
                  </a>
                  <span className="text-[#2d382e]/25" aria-hidden="true">
                    ·
                  </span>
                  <a href={SITE.mobileHref} dir="ltr" className="transition hover:text-[#2f563e]">
                    {SITE.mobile}
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3 border-t border-[#2d382e]/10 pt-5">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={copyAddress}
                className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#2f563e] px-4 py-2.5 text-sm font-extrabold text-[#faf9f6] transition hover:bg-[#3f7052]"
              >
                {copied ? (
                  <>
                    <Check className="size-4" aria-hidden="true" />
                    آدرس کپی شد
                  </>
                ) : (
                  <>
                    <Copy className="size-4" aria-hidden="true" />
                    کپی آدرس
                  </>
                )}
              </button>
              <a
                href={SITE.neshan}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#2f563e]/28 bg-[#faf9f6] px-4 py-2.5 text-sm font-bold text-[#2f563e] transition hover:border-[#2f563e] hover:bg-[#e8f2eb]"
              >
                <NeshanLogo className="size-4.5" />
                نشان
                <ArrowUpLeft className="size-4" aria-hidden="true" />
              </a>
              <a
                href={SITE.balad}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#2f563e]/28 bg-[#faf9f6] px-4 py-2.5 text-sm font-bold text-[#2f563e] transition hover:border-[#2f563e] hover:bg-[#e8f2eb]"
              >
                <BaladLogo className="size-4.5" />
                بلد
                <ArrowUpLeft className="size-4" aria-hidden="true" />
              </a>
            </div>
            <a
              href={SITE.osmUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#556157] transition hover:text-[#2f563e] hover:underline"
            >
              مشاهدهٔ نقشهٔ تمام‌صفحه (OpenStreetMap)
              <ArrowUpLeft className="size-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
