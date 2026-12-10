"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CalendarCheck2, Heart, Menu, Search, ShoppingBag, X } from "lucide-react";
import { LogoMark } from "./Logo";
import { SearchOverlay } from "./SearchOverlay";
import { HEADER_NAV, MOBILE_UTILITY_NAV, isRouteActive } from "@/lib/navigation";
import { cartCount, useHydrated, useShop } from "@/lib/store";
import { faNum } from "@/lib/format";
import styles from "./header.module.css";

export const NAV = HEADER_NAV;

export function Header() {
  const reducedMotion = useReducedMotion();
  const pathname = usePathname();
  const isLanding = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [menuAt, setMenuAt] = useState<string | null>(null);
  const menuOpen = menuAt === pathname;
  const [searchOpen, setSearchOpen] = useState(false);

  const hydrated = useHydrated();
  const cart = useShop((s) => s.cart);
  const wishlist = useShop((s) => s.wishlist);
  const setCartOpen = useShop((s) => s.setCartOpen);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuAt(null);
    };
    const desktop = window.matchMedia("(min-width: 1120px)");
    const onResize = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuAt(null);
    };
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onResize);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
    };
  }, [menuOpen]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setMenuAt(null);
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const cartQty = hydrated ? cartCount(cart) : 0;
  const wishQty = hydrated ? wishlist.length : 0;

  const openSearch = () => {
    setMenuAt(null);
    setSearchOpen(true);
  };

  const openCart = () => {
    setMenuAt(null);
    setCartOpen(true);
  };

  const barContent = (
    <>
      <Link
        href="/"
        className={styles.brandLink}
        aria-label="عینک ساهور — صفحهٔ اصلی"
        onClick={() => setMenuAt(null)}
      >
        <LogoMark className={styles.brandMark} />
      </Link>

      <nav aria-label="ناوبری اصلی" className={styles.centerNav}>
        <ul className={styles.navList}>
          {HEADER_NAV.map((item) => {
            const active = isRouteActive(pathname, item.href, Boolean(item.exact));
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={styles.navLink}
                  onClick={() => setMenuAt(null)}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId={reducedMotion ? undefined : "sahour-nav-line"}
                      className={styles.navIndicator}
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className={styles.actions}>
        <button type="button" className={styles.iconBtn} aria-label="جستجو در محصولات" onClick={openSearch}>
          <Search size={18} aria-hidden="true" />
        </button>

        <Link
          href="/wishlist"
          aria-label="علاقه‌مندی‌ها"
          className={`${styles.iconBtn} ${styles.wishlistBtn}`}
          onClick={() => setMenuAt(null)}
        >
          <Heart size={18} aria-hidden="true" />
          {wishQty > 0 && <span className={styles.counter}>{faNum(wishQty)}</span>}
        </Link>

        <button type="button" className={styles.iconBtn} aria-label="سبد خرید" onClick={openCart}>
          <ShoppingBag size={18} aria-hidden="true" />
          {cartQty > 0 && <span className={styles.counter}>{faNum(cartQty)}</span>}
        </button>

        <Link href="/booking" className={styles.ctaBtn} onClick={() => setMenuAt(null)}>
          <CalendarCheck2 size={15} aria-hidden="true" />
          <span>رزرو نوبت</span>
        </Link>

        <button
          type="button"
          className={styles.mobileMenuBtn}
          aria-label={menuOpen ? "بستن منو" : "باز کردن منو"}
          aria-expanded={menuOpen}
          aria-controls="site-mobile-navigation"
          onClick={() => setMenuAt(menuOpen ? null : pathname)}
        >
          {menuOpen ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
        </button>
      </div>
    </>
  );

  return (
    <div className={styles.headerRoot}>
      {isLanding ? (
        <>
          <div className={styles.landingSpacer} aria-hidden="true" />
          <header
            className={styles.headerLanding}
            data-scrolled={scrolled || undefined}
            data-menu-open={menuOpen || undefined}
          >
            <div className={styles.headerLandingInner}>{barContent}</div>
            <span className={styles.landingNotch} aria-hidden="true">
              <svg viewBox="0 0 168 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M0 0C36 0 54 6 73 24C79 30 89 30 95 24C114 6 132 0 168 0H0Z" fill="#faf9f6" />
                <path
                  d="M0 0.75C36 0.75 54 6.75 73 24.5C79 30.5 89 30.5 95 24.5C114 6.75 132 0.75 168 0.75"
                  stroke="rgba(51, 50, 47, 0.13)"
                  strokeWidth="1.5"
                />
              </svg>
            </span>
          </header>
        </>
      ) : (
        <header
          className={styles.headerFloatingWrap}
          data-scrolled={scrolled || undefined}
          data-menu-open={menuOpen || undefined}
        >
          <div className={styles.headerFloatingBar}>{barContent}</div>
        </header>
      )}

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="site-mobile-navigation"
            className={styles.mobileDrawer}
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: reducedMotion ? 0 : 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            <nav aria-label="ناوبری موبایل" className={styles.mobileNav}>
              <ul className={styles.mobileList}>
                {HEADER_NAV.map((item) => {
                  const active = isRouteActive(pathname, item.href, Boolean(item.exact));
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={styles.mobileLink}
                        onClick={() => setMenuAt(null)}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <div className={styles.mobileDivider} />

              <ul className={styles.mobileSecondaryList}>
                {MOBILE_UTILITY_NAV.map((item) => {
                  const active = isRouteActive(pathname, item.href, Boolean(item.exact));
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={styles.mobileSecondaryLink}
                        onClick={() => setMenuAt(null)}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
