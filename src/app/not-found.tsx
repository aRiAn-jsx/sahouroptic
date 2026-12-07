import Link from "next/link";
import { InteriorHeading } from "@/components/ui/InteriorHeading";
import interior from "@/components/ui/interior.module.css";

export default function NotFound() {
  return (
    <div className={interior.page}>
      <div className={interior.shell}>
        <InteriorHeading title={<>صفحه پیدا نشد <span>۴۰۴</span></>}
          description="شاید آدرس اشتباه وارد شده باشد. از خانه یا فروشگاه دوباره شروع کنید."
          photo="/images/hero/not-found.webp">
          <Link href="/" className={interior.primary}>بازگشت به خانه</Link>
          <Link href="/shop" className={interior.secondary}>رفتن به فروشگاه</Link>
        </InteriorHeading>
      </div>
    </div>
  );
}
