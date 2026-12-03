import type { Metadata } from "next";
import { CartPage } from "@/components/shop/CartPage";

export const metadata: Metadata = { title: "سبد خرید و ثبت سفارش" };

export default function Page() {
  return <CartPage />;
}
