"use client";

import Link from "next/link";
import { PRODUCTS } from "@/lib/products";
import { useHydrated, useShop } from "@/lib/store";
import { ProductCard } from "@/components/shop/ProductCard";

export default function WishlistPage() {
  const hydrated = useHydrated();
  const wishlist = useShop((s) => s.wishlist);
  const list = hydrated ? PRODUCTS.filter((p) => wishlist.includes(p.slug)) : [];
  return (
    <div className="mx-auto max-w-7xl px-5 pt-32">
      <h1 className="text-4xl font-black">علاقه‌مندی‌ها</h1>
      {hydrated && list.length === 0 ? (
        <div className="mt-10 grid h-72 place-items-center rounded-3xl border border-dashed border-line text-center text-mute">
          <div>
            <p>هنوز چیزی را نپسندیده‌اید. روی ♡ کارت محصولات بزنید.</p>
            <Link href="/shop" className="mt-6 inline-block rounded-full bg-fg px-6 py-3 font-black text-canvas">رفتن به فروشگاه</Link>
          </div>
        </div>
      ) : (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((p) => <ProductCard key={p.slug} product={p} />)}
        </div>
      )}
    </div>
  );
}
