"use client";

import Link from "next/link";
import { useState } from "react";
import { Search, ShoppingBag } from "lucide-react";
import { LogoMark } from "@/components/layout/Logo";
import { SearchOverlay } from "@/components/layout/SearchOverlay";
import { cartCount, useHydrated, useShop } from "@/lib/store";
import { faNum } from "@/lib/format";
import styles from "./landing.module.css";

export function LandingHeader() {
  const [searchOpen, setSearchOpen] = useState(false);
  const hydrated = useHydrated();
  const quantity = useShop((state) => cartCount(state.cart));
  const setCartOpen = useShop((state) => state.setCartOpen);

  return (
    <>
      <header className={styles.header}>
        <Link href="/" aria-label="عینک ساهور، خانه"><LogoMark className={styles.logo} /></Link>
        <nav aria-label="منوی اصلی">
          <Link href="/shop">فروشگاه</Link>
          <Link href="#lookbook">لوک‌بوک</Link>
          <Link href="/booking">رزرو مشاوره</Link>
        </nav>
        <div className={styles.headerActions}>
          <button type="button" aria-label="جستجو" onClick={() => setSearchOpen(true)}><Search size={20} /></button>
          <button type="button" className={styles.cartTrigger} aria-label="سبد خرید" onClick={() => setCartOpen(true)}>
            <ShoppingBag size={20} />
            {hydrated && quantity > 0 && <span className={styles.badge}>{faNum(quantity)}</span>}
          </button>
        </div>
      </header>
      <div className="text-fg">
        <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
      </div>
    </>
  );
}
