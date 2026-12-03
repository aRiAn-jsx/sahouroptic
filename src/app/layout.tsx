import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/shop/CartDrawer";
import { FloatingContact } from "@/components/layout/FloatingContact";

const vazir = localFont({
  src: "./fonts/Vazirmatn.woff2",
  variable: "--font-vazir",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "عینک ساهور مشهد | معاینه چشم و فروشگاه عینک",
    template: "%s | عینک ساهور",
  },
  description:
    "معاینه‌ی تخصصی چشم زیر نظر سرکار خانم فخیمی با رزرو آنلاین نوبت و ویزیت رایگان؛ گالری، فروشگاه عینک و ضد آفتاب بلوکنترل در مشهد.",
  keywords: ["عینک مشهد", "اپتومتریست مشهد", "عینک طبی", "عینک آفتابی", "معاینه چشم", "بلوکنترل"],
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fa" dir="rtl" data-scroll-behavior="smooth" className={`${vazir.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <CartDrawer />
        <FloatingContact />
      </body>
    </html>
  );
}
