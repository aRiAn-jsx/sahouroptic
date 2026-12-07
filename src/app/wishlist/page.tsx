"use client";

import Link from "next/link";
import { ArrowUpLeft, Heart } from "lucide-react";
import { PRODUCTS } from "@/lib/products";
import { useHydrated, useShop } from "@/lib/store";
import { ProductCard } from "@/components/shop/ProductCard";
import { InteriorHeading } from "@/components/ui/InteriorHeading";
import interior from "@/components/ui/interior.module.css";
import glass from "@/components/ui/optical-glass.module.css";

export default function WishlistPage() {
  const hydrated = useHydrated();
  const wishlist = useShop((state) => state.wishlist);
  const list = hydrated ? PRODUCTS.filter((product) => wishlist.includes(product.slug)) : [];
  return (
    <div className={interior.page}>
      <div className={interior.shell}>
        <InteriorHeading title="علاقه‌مندی‌ها" art={<Heart strokeWidth={1.2} />} />
        {!hydrated ? (
          <div className={interior.placeholder} role="status" aria-label="در حال بارگذاری علاقه‌مندی‌ها" />
        ) : list.length === 0 ? (
          <div className={`${interior.empty} ${glass.glass}`}>
            <div>
              <p>مدلی ذخیره نشده است. برای ذخیرهٔ عینک، روی قلب کنار آن بزنید.</p>
              <Link href="/shop" className={interior.primary}>دیدن محصولات <ArrowUpLeft size={17} aria-hidden="true" /></Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
            {list.map((product) => <ProductCard key={product.slug} product={product} optical />)}
          </div>
        )}
      </div>
    </div>
  );
}
