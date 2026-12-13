"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  BookOpen,
  CalendarCheck2,
  CalendarClock,
  Glasses,
  Heart,
  Home,
  Images,
  Info,
  LayoutGrid,
  MessageCircle,
  Phone,
  Search,
  Send,
  ShoppingBag,
  Sparkles,
  Stethoscope,
  X,
} from "lucide-react";
import { LogoMark } from "./Logo";
import { SearchOverlay } from "./SearchOverlay";
import { isRouteActive } from "@/lib/navigation";
import { MOBILE_DOCK_TABS, MOBILE_SHEET_ROUTES, type MobileDockTabId } from "@/lib/mobileExperience";
import { cartCount, useHydrated, useShop } from "@/lib/store";
import { faNum } from "@/lib/format";
import { useCatalog } from "@/lib/useCatalog";
import { siteInfo } from "@/lib/catalog";

const SHEET_ICONS: Record<string, typeof Sparkles> = {
  "/configurator": Sparkles,
  "/services": Stethoscope,
  "/gallery": Images,
  "/blog": BookOpen,
  "/about": Info,
  "/contact": Phone,
  "/booking/manage": CalendarClock,
  "/wishlist": Heart,
};

function DockIcon({ id, active }: { id: MobileDockTabId; active: boolean }) {
  const strokeWidth = active ? 2.2 : 1.85;
  switch (id) {
    case "home":
      return <Home size={22} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "shop":
      return <Glasses size={22} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "booking":
      return <CalendarCheck2 size={22} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "cart":
      return <ShoppingBag size={22} strokeWidth={strokeWidth} aria-hidden="true" />;
  }
}

export function MobileDock() {
  const pathname = usePathname();
  const reducedMotion = useReducedMotion();
  const [sheetAt, setSheetAt] = useState<string | null>(null);
  const sheetOpen = sheetAt === pathname;
  const [searchOpen, setSearchOpen] = useState(false);

  const hydrated = useHydrated();
  const cart = useShop((s) => s.cart);
  const cartOpen = useShop((s) => s.cartOpen);
  const wishlist = useShop((s) => s.wishlist);
  const setCartOpen = useShop((s) => s.setCartOpen);
  const SITE = siteInfo(useCatalog());

  const cartQty = hydrated ? cartCount(cart) : 0;
  const wishQty = hydrated ? wishlist.length : 0;

  useEffect(() => {
    if (!sheetOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSheetAt(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [sheetOpen]);

  // Keep /admin uncluttered with its own workspace navigation
  if (pathname.startsWith("/admin")) {
    return null;
  }

  const openSearchFromSheet = () => {
    setSheetAt(null);
    setSearchOpen(true);
  };

  const openCart = () => {
    setSheetAt(null);
    setCartOpen(true);
  };

  return (
    <div className="min-[900px]:hidden">
      {/* Telegram-style Liquid-Glass Slide-Up Sheet */}
      <AnimatePresence>
        {sheetOpen && (
          <>
            <motion.button
              type="button"
              aria-label="بستن منوی دسترسی سریع"
              onClick={() => setSheetAt(null)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.2 }}
              className="fixed inset-0 z-[54] bg-[#132219]/38 backdrop-blur-[4px]"
            />

            <motion.section
              id="sahour-mobile-sheet"
              role="dialog"
              aria-modal="true"
              aria-label="منو و جستجوی ساهور"
              dir="rtl"
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 28, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 420, damping: 34 }}
              className="fixed inset-x-3 bottom-[82px] z-[55] mx-auto max-w-[430px] overflow-hidden rounded-[28px] border border-white/80 bg-[#faf9f6]/92 shadow-[0_24px_56px_-14px_rgba(17,33,24,0.34),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-2xl backdrop-saturate-180"
            >
              <div className="flex justify-center pt-2.5 pb-1">
                <span className="h-1 w-10 rounded-full bg-[#2f563e]/22" aria-hidden="true" />
              </div>

              <div className="flex items-center justify-between px-4 pb-3 pt-1">
                <Link
                  href="/"
                  onClick={() => setSheetAt(null)}
                  className="inline-flex items-center gap-2"
                  aria-label="عینک ساهور — صفحهٔ اصلی"
                >
                  <LogoMark className="h-auto w-[74px]" />
                </Link>
                <button
                  type="button"
                  onClick={() => setSheetAt(null)}
                  aria-label="بستن منو"
                  className="grid size-9 place-items-center rounded-full bg-[#2f563e]/10 text-[#2f563e] transition active:scale-95"
                >
                  <X size={17} aria-hidden="true" />
                </button>
              </div>

              <div className="px-4 pb-3">
                <button
                  type="button"
                  onClick={openSearchFromSheet}
                  className="flex min-h-[44px] w-full items-center gap-2.5 rounded-2xl border border-[#2f563e]/14 bg-white/88 px-3.5 text-right text-[13px] font-semibold text-[#5a6158] shadow-xs transition active:scale-[0.99]"
                >
                  <Search size={16} className="shrink-0 text-[#2f563e]" aria-hidden="true" />
                  <span>جستجو در عینک‌ها، برندها و فرم صورت...</span>
                </button>
              </div>

              <nav aria-label="سایر بخش‌های سایت" className="px-4 pb-3">
                <ul className="grid grid-cols-2 gap-2">
                  {MOBILE_SHEET_ROUTES.map((item) => {
                    const active = isRouteActive(pathname, item.href, Boolean(item.exact));
                    const Icon = SHEET_ICONS[item.href] ?? Sparkles;
                    const showWishBadge = item.href === "/wishlist" && wishQty > 0;
                    const displayLabel = item.href === "/booking/manage" ? "پیگیری نوبت" : item.label;
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          onClick={() => setSheetAt(null)}
                          className={`flex min-h-[46px] items-center gap-2.5 rounded-2xl border px-3 py-2 text-[12.5px] font-bold transition active:scale-[0.98] ${
                            active
                              ? "border-[#2f563e]/26 bg-[#2f563e] text-[#faf9f6] shadow-sm"
                              : "border-[#2d382e]/8 bg-white/76 text-[#1d231e] hover:bg-white"
                          }`}
                        >
                          <span
                            className={`grid size-7 shrink-0 place-items-center rounded-xl ${
                              active ? "bg-white/16 text-[#faf9f6]" : "bg-[#2f563e]/10 text-[#2f563e]"
                            }`}
                          >
                            <Icon size={15} aria-hidden="true" />
                          </span>
                          <span className="truncate">{displayLabel}</span>
                          {showWishBadge && (
                            <span
                              className={`mr-auto rounded-full px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums ${
                                active ? "bg-white/20 text-white" : "bg-[#2f563e] text-white"
                              }`}
                            >
                              {faNum(wishQty)}
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              <div className="flex items-center justify-between gap-2 border-t border-[#2d382e]/10 bg-[#f1f3ee]/70 px-4 py-2.5">
                <span className="text-[11px] font-bold text-[#525b53]">ارتباط سریع:</span>
                <div className="flex items-center gap-1.5">
                  <a
                    href={SITE.phoneHref}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-full bg-white px-2.5 text-[11px] font-bold text-[#244833] shadow-2xs ring-1 ring-[#2f563e]/14"
                  >
                    <Phone size={12} aria-hidden="true" />
                    <span>تماس</span>
                  </a>
                  <a
                    href={SITE.whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-full bg-white px-2.5 text-[11px] font-bold text-[#244833] shadow-2xs ring-1 ring-[#2f563e]/14"
                  >
                    <MessageCircle size={12} aria-hidden="true" />
                    <span>واتس‌اپ</span>
                  </a>
                  <a
                    href={SITE.bale}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-full bg-white px-2.5 text-[11px] font-bold text-[#244833] shadow-2xs ring-1 ring-[#2f563e]/14"
                  >
                    <Send size={12} aria-hidden="true" />
                    <span>بله</span>
                  </a>
                </div>
              </div>
            </motion.section>
          </>
        )}
      </AnimatePresence>

      {/* Telegram Liquid-Glass Floating Icon-Only Bottom Dock + Detached Orb */}
      <div
        dir="rtl"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[56] px-4 pb-[max(12px,env(safe-area-inset-bottom))]"
      >
        <div className="mx-auto flex max-w-[360px] items-center gap-2.5">
          <nav
            aria-label="ناوبری پایین موبایل"
            className="pointer-events-auto grid flex-1 grid-cols-4 items-center gap-1 rounded-full border border-white/85 bg-[#faf9f6]/82 p-1.5 shadow-[0_14px_34px_-10px_rgba(19,35,25,0.3),0_3px_10px_rgba(19,35,25,0.08),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-2xl backdrop-saturate-180"
          >
            {MOBILE_DOCK_TABS.map((tab) => {
              const isCart = tab.id === "cart";
              const active = isCart
                ? cartOpen || pathname === "/cart"
                : Boolean(tab.href && isRouteActive(pathname, tab.href, Boolean(tab.exact)));

              const inner = (
                <>
                  {active && (
                    <motion.span
                      layoutId={reducedMotion ? undefined : "sahour-mobile-dock-pill"}
                      transition={{ type: "spring", stiffness: 440, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#2f563e]/13 ring-1 ring-[#2f563e]/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center justify-center">
                    <DockIcon id={tab.id} active={active} />
                    {isCart && cartQty > 0 && (
                      <span className="absolute -top-1.5 -left-2 grid min-w-[16px] h-[16px] place-items-center rounded-full bg-[#2f563e] px-1 text-[9.5px] font-extrabold leading-none text-white tabular-nums ring-2 ring-[#faf9f6]">
                        {faNum(cartQty)}
                      </span>
                    )}
                  </span>
                </>
              );

              const itemClass = `relative flex min-h-[44px] h-[44px] w-full items-center justify-center rounded-full transition-transform duration-150 active:scale-92 focus-visible:outline-2 focus-visible:outline-[#2f563e] ${
                active ? "text-[#1c422c]" : "text-[#586057]"
              }`;

              if (isCart) {
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={openCart}
                    aria-label={tab.label}
                    aria-expanded={cartOpen}
                    className={itemClass}
                  >
                    {inner}
                  </button>
                );
              }

              return (
                <Link
                  key={tab.id}
                  href={tab.href!}
                  aria-label={tab.label}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setSheetAt(null)}
                  className={itemClass}
                >
                  {inner}
                </Link>
              );
            })}
          </nav>

          {/* Detached Telegram-style Circular Action Orb */}
          <button
            type="button"
            onClick={() => setSheetAt(sheetOpen ? null : pathname)}
            aria-label={sheetOpen ? "بستن منو و جستجو" : "منو و جستجو"}
            aria-expanded={sheetOpen}
            aria-controls="sahour-mobile-sheet"
            className={`pointer-events-auto relative grid size-[56px] shrink-0 place-items-center rounded-full border transition-all duration-200 active:scale-92 focus-visible:outline-2 focus-visible:outline-[#2f563e] ${
              sheetOpen
                ? "border-[#2f563e] bg-[#2f563e] text-[#faf9f6] shadow-[0_14px_30px_-8px_rgba(47,86,62,0.55)]"
                : "border-white/85 bg-[#faf9f6]/84 text-[#234733] shadow-[0_14px_34px_-10px_rgba(19,35,25,0.3),0_3px_10px_rgba(19,35,25,0.08),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-2xl backdrop-saturate-180"
            }`}
          >
            {sheetOpen ? (
              <X size={22} strokeWidth={2.2} aria-hidden="true" />
            ) : (
              <LayoutGrid size={22} strokeWidth={2} aria-hidden="true" />
            )}
            {!sheetOpen && wishQty > 0 && (
              <span
                className="absolute top-2.5 right-2.5 size-2 rounded-full bg-[#2f563e] ring-2 ring-[#faf9f6]"
                aria-hidden="true"
              />
            )}
          </button>
        </div>
      </div>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
