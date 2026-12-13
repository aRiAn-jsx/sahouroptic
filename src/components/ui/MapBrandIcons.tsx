import Image from "next/image";

export const NESHAN_LOGO_SRC = "/assets/aistudio/neshan-icon_951afcf7.png";
export const BALAD_LOGO_SRC = "/assets/aistudio/Balad-Logo-1030x1030_f86a59c2.webp";

export function NeshanLogo({ className = "size-4" }: { className?: string }) {
  return (
    <span className={`relative inline-block shrink-0 overflow-hidden ${className}`} aria-hidden="true">
      <Image
        src={NESHAN_LOGO_SRC}
        alt=""
        fill
        sizes="32px"
        className="object-contain"
      />
    </span>
  );
}

export function BaladLogo({ className = "size-4" }: { className?: string }) {
  return (
    <span className={`relative inline-block shrink-0 overflow-hidden rounded-[4px] ${className}`} aria-hidden="true">
      <Image
        src={BALAD_LOGO_SRC}
        alt=""
        fill
        sizes="32px"
        className="scale-[1.82] object-contain"
      />
    </span>
  );
}
