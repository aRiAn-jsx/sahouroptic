import type { Metadata } from "next";
import { ManageBooking } from "@/components/booking/ManageBooking";
import { PageHero } from "@/components/ui/PageHero";

export const metadata: Metadata = {
  title: "پیگیری و جابجایی نوبت",
  description: "وضعیت نوبت را ببینید، زمان آن را تا همان روز جابجا کنید یا لغو کنید.",
};

export default function ManagePage() {
  return (
    <>
      <PageHero kicker="MY BOOKING" title="پیگیری و جابجایی نوبت" sub="با شماره موبایل و کد پیگیری، وضعیت نوبت را ببینید و در صورت نیاز زمان آن را تغییر دهید." />
      <section className="mx-auto max-w-7xl px-5">
        <ManageBooking />
      </section>
    </>
  );
}
