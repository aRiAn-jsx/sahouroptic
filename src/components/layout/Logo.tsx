import Image from "next/image";
import logo from "../../../public/images/sahoor-logo.png";
import Link from "next/link";

export function LogoMark({ className = "h-auto w-28" }: { className?: string }) {
  return <Image src={logo} alt="" className={className} />;
}

export function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label="عینک ساهور — صفحه اصلی">
      <LogoMark />
    </Link>
  );
}
