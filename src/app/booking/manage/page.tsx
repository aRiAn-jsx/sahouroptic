import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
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
        <header className={`${styles.heroCopy} !px-0 !pt-0`}>
          <h1 className="text-4xl font-black leading-tight sm:text-6xl">پیگیری نوبت</h1>
          <p className={styles.heroLead}>با شماره موبایل و کد پیگیری، نوبت ثبت‌شده در این دستگاه را پیدا کنید.</p>
          <Link href="/booking" className={styles.secondary}>رزرو نوبت جدید <ArrowUpLeft size={16} aria-hidden="true" /></Link>
        </header>
        <ManageBooking />
      </div>
    </div>
  );
}
