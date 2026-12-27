import Image from "next/image";

export const SNAPPPAY_LOGO_SRC = "/assets/aistudio/____-___b33896e0.webp";
export const TOROBPAY_LOGO_SRC = "/assets/aistudio/___-___4693fa67.webp";

export function SnappPayMark({ className = "size-10" }: { className?: string }) {
  return (
    <span
      className={`relative inline-grid shrink-0 place-items-center overflow-hidden rounded-xl border border-[#008eff]/20 bg-white shadow-[0_6px_14px_-8px_rgba(0,118,245,0.28)] ${className}`}
      aria-hidden="true"
    >
      <Image
        src={SNAPPPAY_LOGO_SRC}
        alt=""
        fill
        sizes="48px"
        className="scale-[1.32] object-contain p-0.5"
      />
    </span>
  );
}

export function TorobPayMark({ className = "size-10" }: { className?: string }) {
  return (
    <span
      className={`relative inline-grid shrink-0 place-items-center overflow-hidden rounded-xl border border-[#2d5a27]/20 bg-white shadow-[0_6px_14px_-8px_rgba(33,78,34,0.25)] ${className}`}
      aria-hidden="true"
    >
      <Image
        src={TOROBPAY_LOGO_SRC}
        alt=""
        fill
        sizes="48px"
        className="scale-[1.12] object-contain p-0.5"
      />
    </span>
  );
}

export function SahourPayMark({ className = "size-10" }: { className?: string }) {
  return (
    <span
      className={`inline-grid shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#2f563e] to-[#203c2b] text-[#faf9f6] shadow-[0_6px_14px_-6px_rgba(47,86,62,0.45)] ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 28 28" className="h-[58%] w-[58%]" fill="none">
        <rect x="4" y="7" width="20" height="14" rx="3.2" stroke="currentColor" strokeWidth="2" />
        <path d="M4.5 11.5h19" stroke="currentColor" strokeWidth="2" />
        <path d="M8.5 16.5h5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </span>
  );
}
