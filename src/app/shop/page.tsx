import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopBrowser } from "@/components/shop/ShopBrowser";
import { PageHero } from "@/components/ui/PageHero";
import { CATEGORIES, type CategoryId } from "@/lib/products";

export const metadata: Metadata = {
  title: "فروشگاه عینک",
  description: "عینک طبی، آفتابی، کودک، بلوکنترل، ضد آفتاب و اکسسوری با قیمت‌های جدید و فیلتر برند، دسته، نوع پوست، قیمت و موجودی.",
};

async function ShopFromParams({ searchParams }: Pick<PageProps<"/shop">, "searchParams">) {
  const { cat, sale } = await searchParams;
  const initial = typeof cat === "string" && cat in CATEGORIES ? (cat as CategoryId) : undefined;
  return <ShopBrowser key={initial ?? "all"} initialCat={initial} discountedOnly={sale === "1"} />;
}

export default function ShopPage({ searchParams }: PageProps<"/shop">) {
  return (
    <>
      <PageHero
        kicker="THE SHOP"
        title={<>ویترین <span className="prism-text">ساهور</span></>}
        sub="قیمت‌های جدید، فیلتر بر اساس برند، دسته، نوع پوست، قیمت و موجودی؛ عینک‌ها را سه‌بعدی هم ببینید."
      />
      <Suspense fallback={<div className="mx-auto h-[60vh] max-w-7xl px-5" />}>
        <ShopFromParams searchParams={searchParams} />
      </Suspense>
    </>
  );
}
