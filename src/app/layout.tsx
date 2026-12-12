import { existsSync } from "node:fs";
import {catalog} from "@/lib/database";
import {CatalogProvider} from "@/lib/useCatalog";
export const dynamic = "force-dynamic";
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

const estedad = localFont({
  src: "./fonts/Estedad.ttf",
  variable: "--font-estedad",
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
  themeColor: "#faf9f6",
};

// The licensed webfont is provisioned privately alongside the deployment.
const hastiFile = ["woff2", "woff"]
  .map((extension) => `/fonts/hasti/Hasti.${extension}`)
  .find((file) => existsSync(`public${file}`));

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fa"
      dir="rtl"
      data-scroll-behavior="smooth"
      className={`${vazir.variable} ${estedad.variable} h-full antialiased`}
    >
      {hastiFile && (
        <head>
          <style>{`@font-face {
            font-family: "Hasti";
            src: url("${hastiFile}");
            font-style: normal;
            font-weight: 400;
            font-display: swap;
          }`}</style>
        </head>
      )}
      <body className="min-h-full flex flex-col font-sans bg-canvas text-fg">
        <CatalogProvider value={catalog()}>
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <CartDrawer />
        <FloatingContact />
        </CatalogProvider>
      </body>
    </html>
  );
}
