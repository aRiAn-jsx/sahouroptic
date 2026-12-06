"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Search, ShoppingBag } from "lucide-react";
import { LogoMark } from "@/components/layout/Logo";
import { SearchOverlay } from "@/components/layout/SearchOverlay";
import { cartCount, useHydrated, useShop } from "@/lib/store";
import { faNum } from "@/lib/format";
import styles from "./landing.module.css";

export function LandingHeader() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    const hero = document.getElementById("collection-hero");
    if (!hero) return;

    function update() {
      if (hero && header.current) {
        setPastHero(hero.getBoundingClientRect().bottom <= header.current.getBoundingClientRect().bottom);
      }
    }

    update();
    window.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(hero);
    if (header.current) observer.observe(header.current);
    return () => {
      window.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, []);

  const hydrated = useHydrated();
  const quantity = useShop((state) => cartCount(state.cart));
  const setCartOpen = useShop((state) => state.setCartOpen);

  return (
    <>
      <header ref={header} className={styles.header} data-past-hero={pastHero}>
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
        <span className={styles.headerNotch} aria-hidden="true">
          <svg viewBox="0 0 168 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 0C36 0 54 6 73 24C79 30 89 30 95 24C114 6 132 0 168 0H0Z" fill="#faf9f6" />
            <path d="M0 0.75C36 0.75 54 6.75 73 24.5C79 30.5 89 30.5 95 24.5C114 6.75 132 0.75 168 0.75" stroke="rgba(51, 50, 47, 0.14)" strokeWidth="1.5" />
          </svg>
        </span>
      </header>
      <div className="text-fg">
        <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
      </div>
    </>
  );
}
