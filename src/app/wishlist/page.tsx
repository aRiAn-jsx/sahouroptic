"use client";
import {useCatalog} from "@/lib/useCatalog";


import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";

import { useHydrated, useShop } from "@/lib/store";
import { ProductCard } from "@/components/shop/ProductCard";
import { InteriorHeading } from "@/components/ui/InteriorHeading";
import interior from "@/components/ui/interior.module.css";

export default function WishlistPage() {
  const PRODUCTS=useCatalog().products;

  const hydrated = useHydrated();
  const wishlist = useShop((state) => state.wishlist);
  const list = hydrated ? PRODUCTS.filter((product) => wishlist.includes(product.slug)) : [];
  const empty = hydrated && list.length === 0;
  return (
    <div className={interior.page}>
      <div className={interior.shell}>
        <InteriorHeading title="علاقه‌مندی‌ها" photo="/images/hero/wishlist.webp"
          description={empty ? "برای ذخیرهٔ عینک، روی قلب کنار آن بزنید." : undefined}>
          {empty && <Link href="/shop" className={interior.primary}>دیدن محصولات <ArrowUpLeft size={17} aria-hidden="true" /></Link>}
        </InteriorHeading>
        {!hydrated ? (
          <p className="sr-only" role="status">در حال بارگذاری علاقه‌مندی‌ها</p>
        ) : list.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
            {list.map((product) => <ProductCard key={product.slug} product={product} optical />)}
          </div>
        ) : null}
      </div>
    </div>
  );
}
