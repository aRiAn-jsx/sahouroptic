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

export const TWELVE_HOURS_SECONDS = 12 * 3600;
export const TWELVE_HOURS_MS = TWELVE_HOURS_SECONDS * 1000;

export interface CountdownParts {
  hours: string;
  minutes: string;
  seconds: string;
}

export interface TwelveHourCycleState {
  remainingSeconds: number;
  nextEndMs: number;
}

/**
 * Pure repeating 12-hour countdown engine.
 * - Starts at 12:00:00 (43,200s) when no valid deadline is stored.
 * - Counts down every second toward 0.
 * - Whenever the deadline hits or passes 0, rolls forward to a fresh 12-hour cycle.
 */
export function computeTwelveHourCycleCountdown(
  nowMs: number,
  anchorEndMs?: number | null,
): TwelveHourCycleState {
  const hasValidAnchor =
    typeof anchorEndMs === "number" &&
    Number.isFinite(anchorEndMs) &&
    anchorEndMs > 0 &&
    anchorEndMs <= nowMs + TWELVE_HOURS_MS;

  if (!hasValidAnchor) {
    return {
      remainingSeconds: TWELVE_HOURS_SECONDS,
      nextEndMs: nowMs + TWELVE_HOURS_MS,
    };
  }

  if (anchorEndMs <= nowMs) {
    const elapsedPastEnd = nowMs - anchorEndMs;
    const cyclesPassed = Math.floor(elapsedPastEnd / TWELVE_HOURS_MS) + 1;
    const nextEndMs = anchorEndMs + cyclesPassed * TWELVE_HOURS_MS;
    const remainingSeconds = Math.max(
      1,
      Math.min(TWELVE_HOURS_SECONDS, Math.ceil((nextEndMs - nowMs) / 1000)),
    );
    return { remainingSeconds, nextEndMs };
  }

  const remainingSeconds = Math.max(
    1,
    Math.min(TWELVE_HOURS_SECONDS, Math.ceil((anchorEndMs - nowMs) / 1000)),
  );
  return { remainingSeconds, nextEndMs: anchorEndMs };
}

/**
 * Formats remaining seconds into zero-padded Persian digits (HH:MM:SS).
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
