import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpLeft, CalendarClock } from "lucide-react";
import { InteriorHeading } from "@/components/ui/InteriorHeading";
import { ManageBooking } from "@/components/booking/ManageBooking";
import styles from "@/components/ui/interior.module.css";

export const metadata: Metadata = {
  title: "پیگیری و جابه‌جایی نوبت",
  description: "وضعیت نوبت را ببینید و زمان آن را جابه‌جا یا نوبت را لغو کنید.",
};

export default function ManagePage() {
  return (
    <div className={styles.page}>
      <div className={styles.shell}>
        <InteriorHeading title="پیگیری نوبت"
          description="با شماره موبایل و کد پیگیری، نوبت ثبت‌شده در این دستگاه را پیدا کنید."
          art={<CalendarClock strokeWidth={1.2} />}>
          <Link href="/booking" className={styles.secondary}>رزرو نوبت جدید <ArrowUpLeft size={16} aria-hidden="true" /></Link>
        </InteriorHeading>
        <ManageBooking />
      </div>
    </div>
  );
}
