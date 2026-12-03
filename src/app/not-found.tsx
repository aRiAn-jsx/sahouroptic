import Link from "next/link";
import { GlassesSVG } from "@/components/GlassesSVG";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[80svh] max-w-xl flex-col items-center justify-center px-5 pt-24 text-center">
      <GlassesSVG
        config={{ shape: "round", finish: "glossy", frameColor: "#ece8df", templeColor: "#ece8df", lens: "smoke" }}
        className="w-64 -rotate-12 opacity-80"
      />
      <h1 className="mt-10 text-5xl font-black">۴۰۴</h1>
      <p className="mt-4 leading-8 text-mute">این صفحه را حتی با عینک هم نمی‌شود دید! شاید آدرس اشتباه است.</p>
      <Link href="/" className="mt-8 rounded-full bg-fg px-7 py-3.5 font-black text-canvas">بازگشت به خانه</Link>
    </div>
  );
}
