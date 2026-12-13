import { ALL_NAV_ROUTES, type NavItem } from "./navigation";

export type MobileDockTabId = "home" | "shop" | "booking" | "cart";

export interface MobileDockTab {
  id: MobileDockTabId;
  label: string;
  href?: string;
  exact?: boolean;
}

export const MOBILE_DOCK_TABS: MobileDockTab[] = [
  { id: "home", label: "خانه", href: "/", exact: true },
  { id: "shop", label: "فروشگاه", href: "/shop" },
  { id: "booking", label: "نوبت", href: "/booking", exact: true },
  { id: "cart", label: "سبد خرید" },
];

const DOCK_HREFS = new Set(
  MOBILE_DOCK_TABS.map((tab) => tab.href).filter((href): href is string => Boolean(href)),
);

/**
 * Secondary routes exposed inside the Telegram-style mobile sheet so every
 * destination from HEADER_NAV and MOBILE_UTILITY_NAV stays one tap away.
 */
export const MOBILE_SHEET_ROUTES: NavItem[] = ALL_NAV_ROUTES.filter(
  (item) => !DOCK_HREFS.has(item.href) && item.href !== "/cart",
);

/**
 * Computes rounded integer discount percentage for compact mobile offer badges.
 */
export function computeOfferDiscountPercent(price: number, oldPrice?: number): number | null {
  if (!oldPrice || oldPrice <= price || price <= 0) return null;
  const pct = Math.round(((oldPrice - price) / oldPrice) * 100);
  return pct > 0 ? pct : null;
}

export interface CountdownParts {
  hours: string;
  minutes: string;
  seconds: string;
}

/**
 * Computes time remaining until the end of the current UTC/local day for the
 * mobile special-offers countdown strip, returning zero-padded Persian digits.
 */
export function formatCountdownParts(remainingSeconds: number): CountdownParts {
  const safe = Math.max(0, Math.floor(remainingSeconds));
  const hours = Math.floor(safe / 3600) % 24;
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const padFa = (n: number) =>
    String(n)
      .padStart(2, "0")
      .replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);

  return {
    hours: padFa(hours),
    minutes: padFa(minutes),
    seconds: padFa(seconds),
  };
}

export interface CoverflowTransform {
  scale: number;
  opacity: number;
  rotateY: number;
  translateY: number;
  zIndex: number;
}

/**
 * Pure 3D coverflow interpolation for the mobile featured-frames deck.
 * `distance` is normalized signed offset from the active card (-2 .. +2).
 */
export function computeCoverflowTransform(distance: number): CoverflowTransform {
  const clamped = Math.max(-2, Math.min(2, distance));
  const abs = Math.abs(clamped);
  const scale = Number((1 - Math.min(abs, 1.35) * 0.1).toFixed(3));
  const opacity = Number(Math.max(0.55, 1 - abs * 0.24).toFixed(3));
  const rotateY = Number((clamped * -8).toFixed(2));
  const translateY = Number((Math.min(abs, 1.5) * 9).toFixed(2));
  const zIndex = Math.max(1, 10 - Math.round(abs * 4));
  return { scale, opacity, rotateY, translateY, zIndex };
}
