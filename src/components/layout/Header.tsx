"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Heart, Menu, Search, ShoppingBag, X, CalendarHeart } from "lucide-react";
import { Logo, LogoMark } from "./Logo";
import { cartCount, useHydrated, useShop } from "@/lib/store";
import { faNum } from "@/lib/format";
import { SearchOverlay } from "./SearchOverlay";
import styles from "./Header.module.css";

export const NAV = [
  { href: "/", label: "خانه" },
  { href: "/home-2", label: "خانه ۲" },
  { href: "/services", label: "خدمات" },
  { href: "/gallery", label: "گالری" },
  { href: "/shop", label: "فروشگاه" },
  { href: "/configurator", label: "طراحی عینک", badge: "3D" },
  { href: "/about", label: "معرفی متخصص" },
  { href: "/contact", label: "تماس" },
];

export function Header() {
  const pathname = usePathname();
  const isHomepage = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  // the menu belongs to the page it was opened on, so navigating closes it
  const [menuAt, setMenuAt] = useState<string | null>(null);
  const menu = menuAt === pathname;
  const [search, setSearch] = useState(false);
  const hydrated = useHydrated();
  const cart = useShop((s) => s.cart);
  const wishlist = useShop((s) => s.wishlist);
  const setCartOpen = useShop((s) => s.setCartOpen);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (!menu) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuAt(null);
    };
    const desktop = window.matchMedia(`(min-width: ${isHomepage ? 1200 : 1024}px)`);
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
  }, [menu, isHomepage]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const count = hydrated ? cartCount(cart) : 0;
  const wishCount = hydrated ? wishlist.length : 0;

  // The atelier has its own dark navigation; retain the existing shell elsewhere.
  if (pathname === "/home-2") return null;

  return (
    <>
      <header
        className={isHomepage ? styles.homeHeader : "fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5"}
        data-scrolled={scrolled || menu || undefined}
      >
        <div
          className={isHomepage ? styles.homeInner : `mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 rounded-2xl px-4 transition-all duration-500 ${
            scrolled || menu ? "glass shadow-2xl shadow-black/40" : "bg-transparent"
          }`}
        >
          {isHomepage ? (
            <Link href="/" className={styles.brand} aria-label="عینک ساهور — صفحه اصلی">
              <LogoMark className={styles.logoMark} />
            </Link>
          ) : <Logo />}

          <nav aria-label="ناوبری اصلی" className={isHomepage ? styles.homeNav : "hidden items-center gap-1 lg:flex"}>
            {NAV.map((n) => {
              const active = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  aria-current={active ? "page" : undefined}
                  className={isHomepage ? styles.navLink : `relative rounded-full px-3.5 py-2 text-sm transition-colors ${
                    active ? "text-fg" : "text-mute hover:text-fg"
                  }`}
                >
                  {active && !isHomepage && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full bg-fg/[0.07]"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="relative flex items-center gap-1.5">
                    {n.label}
                    {n.badge && (
                      <span className={isHomepage ? styles.navBadge : "prism-bg rounded px-1 text-[9px] font-black text-canvas"}>{n.badge}</span>
                    )}
                  </span>
                </Link>
              );
            })}
          </nav>

          <div className={`flex items-center gap-1 ${isHomepage ? styles.homeActions : ""}`}>
            <IconBtn label="جستجو" onClick={() => setSearch(true)}>
              <Search className="size-[18px]" />
            </IconBtn>
            <Link href="/wishlist" aria-label="علاقه‌مندی‌ها" className="relative hidden rounded-full p-2.5 text-mute transition hover:bg-fg/5 hover:text-fg sm:block">
              <Heart className="size-[18px]" />
              {wishCount > 0 && <Badge n={wishCount} />}
            </Link>
            <IconBtn label="سبد خرید" onClick={() => setCartOpen(true)}>
              <ShoppingBag className="size-[18px]" />
              {count > 0 && <Badge n={count} />}
            </IconBtn>
            <Link
              href="/booking"
              className={isHomepage ? styles.booking : "mr-1 hidden items-center gap-2 rounded-full bg-fg px-4 py-2 text-sm font-bold text-canvas transition hover:scale-[1.03] md:flex"}
            >
              <CalendarHeart className="size-4" />
              رزرو نوبت
            </Link>
            <IconBtn
              label={menu ? "بستن منو" : "منو"}
              onClick={() => setMenuAt(menu ? null : pathname)}
              className={isHomepage ? styles.menuToggle : "lg:hidden"}
              expanded={menu}
              controls="site-mobile-navigation"
            >
              {menu ? <X className="size-5" /> : <Menu className="size-5" />}
            </IconBtn>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menu && (
          <motion.div
            id="site-mobile-navigation"
            initial={{ clipPath: "circle(0% at 92% 4%)" }}
            animate={{ clipPath: "circle(150% at 92% 4%)" }}
            exit={{ clipPath: "circle(0% at 92% 4%)" }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className={isHomepage ? styles.homeMenu : "fixed inset-0 z-40 flex flex-col justify-center bg-canvas-2 px-8 pt-24 lg:hidden"}
          >
            <nav aria-label="ناوبری موبایل" className="flex flex-col gap-2">
              {NAV.map((n, i) => (
                <motion.div
                  key={n.href}
                  initial={{ opacity: 0, x: 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 + i * 0.05 }}
                >
                  <Link href={n.href} onClick={() => setMenuAt(null)} className="block py-2 text-3xl font-black">
                    {n.label}
                  </Link>
                </motion.div>
              ))}
              <Link href="/booking/manage" className="py-2 text-xl text-mute">پیگیری و جابجایی نوبت</Link>
              <Link href="/wishlist" className="py-2 text-xl text-mute">علاقه‌مندی‌ها</Link>
            </nav>
            <Link
              href="/booking"
              className="prism-bg mt-10 rounded-2xl py-4 text-center font-black text-canvas"
            >
              رزرو نوبت معاینه
            </Link>
          </motion.div>
        )}
      </AnimatePresence>

      <SearchOverlay open={search} onClose={() => setSearch(false)} />
    </>
  );
}

function IconBtn({
  children,
  label,
  onClick,
  className = "",
  expanded,
  controls,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  className?: string;
  expanded?: boolean;
  controls?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-expanded={expanded}
      aria-controls={controls}
      onClick={onClick}
      className={`relative rounded-full p-2.5 text-mute transition hover:bg-fg/5 hover:text-fg ${className}`}
    >
      {children}
    </button>
  );
}

function Badge({ n }: { n: number }) {
  return (
    <span className="prism-bg absolute -top-0.5 -left-0.5 grid min-w-[18px] place-items-center rounded-full px-1 text-[10px] font-black leading-[18px] text-canvas">
      {faNum(n)}
    </span>
  );
}
