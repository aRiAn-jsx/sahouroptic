export interface NavItem {
  href: string;
  label: string;
  exact?: boolean;
}

/**
 * Direct top-bar navigation links rendered cleanly across every page of the site.
 * Combined with Wishlist, Cart, and Booking CTA in the action cluster, every core destination is one click away.
 */
export const HEADER_NAV: NavItem[] = [
  { href: "/", label: "خانه", exact: true },
  { href: "/home-2", label: "خانه دو", exact: true },
  { href: "/shop", label: "فروشگاه" },
  { href: "/configurator", label: "طراحی عینک" },
  { href: "/services", label: "خدمات" },
  { href: "/gallery", label: "گالری" },
  { href: "/blog", label: "مجله" },
  { href: "/about", label: "دربارهٔ ما" },
  { href: "/contact", label: "تماس" },
];

/** Secondary routes exposed in the compact mobile drawer alongside HEADER_NAV. */
export const MOBILE_UTILITY_NAV: NavItem[] = [
  { href: "/booking", label: "رزرو آنلاین نوبت", exact: true },
  { href: "/booking/manage", label: "پیگیری و جابجایی نوبت", exact: true },
  { href: "/wishlist", label: "علاقه‌مندی‌ها" },
  { href: "/cart", label: "سبد خرید" },
];

export const ALL_NAV_ROUTES: NavItem[] = [...HEADER_NAV, ...MOBILE_UTILITY_NAV];

/**
 * Determines whether a navigation href is active for the current pathname.
 * Prevents nested routes like `/booking` from falsely matching `/booking/manage`.
 */
export function isRouteActive(pathname: string, href: string, exact = false): boolean {
  const cleanPath = pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
  const cleanHref = href.length > 1 && href.endsWith("/") ? href.slice(0, -1) : href;

  if (cleanHref === "/") {
    return cleanPath === "/";
  }
  if (exact) {
    return cleanPath === cleanHref;
  }
  return cleanPath === cleanHref || cleanPath.startsWith(`${cleanHref}/`);
}
