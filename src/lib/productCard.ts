import { faNum } from "./format";
import { CATEGORIES, type Product } from "./products";

export interface ProductCardPhoto {
  src: string;
  sizes?: string;
  fit?: "cover" | "contain" | "studio";
  objectPosition?: string;
}

export interface ProductBadge {
  label: string;
  tone: "green" | "muted";
}

/**
 * Cohesive Warm Travertine & Sage Atelier editorial photography mapped across all 30 catalog products.
 * Every image is a verified local high-resolution photograph sharing one unified lighting & material palette.
 */
const STUDIO_OPTICAL_TITANIUM = { src: "/images/studio/optical-titanium.jpg", fit: "cover" as const, objectPosition: "center 42%" };
const STUDIO_OPTICAL_TORTOISE = { src: "/images/studio/optical-tortoise.jpg", fit: "cover" as const, objectPosition: "center 42%" };
const STUDIO_SUN_AVIATOR = { src: "/images/studio/sunglasses-aviator.jpg", fit: "cover" as const, objectPosition: "center 42%" };
const STUDIO_SUN_SCULPTED = { src: "/images/studio/sunglasses-sculpted.jpg", fit: "cover" as const, objectPosition: "center 40%" };
const STUDIO_CARE_SKINCARE = { src: "/images/studio/care-skincare.jpg", fit: "cover" as const, objectPosition: "center 44%" };
const STUDIO_SHOP_PANTO = { src: "/images/editorial/shop-banner.webp", fit: "cover" as const, objectPosition: "62% 52%" };
const STUDIO_BLUE_LIGHT = { src: "/images/hero/blue-light.webp", fit: "cover" as const, objectPosition: "center 52%" };
const STUDIO_KIDS = { src: "/images/hero/kids.webp", fit: "cover" as const, objectPosition: "center 52%" };
const STUDIO_FRAME_PAIR = { src: "/images/hero/frame-guide.webp", fit: "cover" as const, objectPosition: "center 46%" };
const STUDIO_GALLERY_SUN = { src: "/images/hero/gallery.webp", fit: "cover" as const, objectPosition: "68% 58%" };
const STUDIO_OLIVE_ACETATE = { src: "/images/hero/wishlist.webp", fit: "cover" as const, objectPosition: "42% 42%" };
const STUDIO_LEATHER_CASE = { src: "/images/hero/cart.webp", fit: "cover" as const, objectPosition: "44% 50%" };

const PRODUCT_PHOTOS: Record<string, { src: string; fit: "cover" | "contain" | "studio"; objectPosition?: string }> = {
  // Optical (9)
  "lindberg-air-titanium-morten": STUDIO_OPTICAL_TITANIUM,
  "rayban-clubmaster-rx5154": STUDIO_SHOP_PANTO,
  "oliver-peoples-omalley-ov5183": STUDIO_OPTICAL_TORTOISE,
  "moscot-lemtosh-optical": STUDIO_OLIVE_ACETATE,
  "tom-ford-tf5401-optical": STUDIO_FRAME_PAIR,
  "persol-po3007v-meflecto": STUDIO_OPTICAL_TORTOISE,
  "silhouette-tma-5515": STUDIO_OPTICAL_TITANIUM,
  "cartier-ct0092o-rimless": STUDIO_OPTICAL_TITANIUM,
  "celine-triomphe-cl50104i": STUDIO_OLIVE_ACETATE,

  // Sunglasses (9)
  "rayban-aviator-rb3025": STUDIO_SUN_AVIATOR,
  "rayban-wayfarer-rb2140": STUDIO_SUN_SCULPTED,
  "oakley-holbrook-oo9102": STUDIO_GALLERY_SUN,
  "persol-po0649-havana": STUDIO_SUN_AVIATOR,
  "prada-symbole-spr17w": STUDIO_SUN_SCULPTED,
  "maui-jim-one-way-polarized": STUDIO_GALLERY_SUN,
  "carrera-grand-prix-2": STUDIO_SUN_AVIATOR,
  "saint-laurent-sl276-mica": STUDIO_SUN_SCULPTED,
  "gucci-gg0010s-square": STUDIO_GALLERY_SUN,

  // Night (2)
  "zeiss-drivesafe-night-rect": STUDIO_BLUE_LIGHT,
  "hoya-enroute-night-panto": STUDIO_SHOP_PANTO,

  // Blue-Control (3)
  "gunnar-intercept-blue": STUDIO_BLUE_LIGHT,
  "izipizi-screen-d-tortoise": STUDIO_OPTICAL_TORTOISE,
  "dior-pacific-r1i-blue": STUDIO_FRAME_PAIR,

  // Kids (3)
  "nanovista-crew-kids": STUDIO_KIDS,
  "rayban-junior-ry1536": STUDIO_KIDS,
  "izipizi-kids-sun-navy": STUDIO_KIDS,

  // Skincare (2)
  "laroche-posay-anthelios-uvmune400": STUDIO_CARE_SKINCARE,
  "isdin-fusion-water-magic-spf50": STUDIO_CARE_SKINCARE,

  // Accessories (2)
  "zeiss-lens-cleaning-kit": STUDIO_CARE_SKINCARE,
  "rayban-leather-hard-case": STUDIO_LEATHER_CASE,
};

export function getProductDiscount(price: number, oldPrice?: number): number {
  if (!oldPrice || oldPrice <= price || oldPrice <= 0) return 0;
  return Math.floor(((oldPrice - price) / oldPrice) * 100);
}

export function formatPriceParts(price: number): { amount: string; currency: string } {
  return {
    amount: price.toLocaleString("fa-IR"),
    currency: "تومان",
  };
}

export function getProductBadge(
  product: Pick<Product, "inStock" | "price" | "oldPrice" | "isNew" | "bestSeller" | "category">,
): ProductBadge {
  if (!product.inStock) {
    return { label: "ناموجود", tone: "muted" };
  }
  const discount = getProductDiscount(product.price, product.oldPrice);
  if (discount > 0) {
    return { label: `${faNum(discount)}٪ تخفیف`, tone: "green" };
  }
  if (product.isNew) {
    return { label: "جدید", tone: "green" };
  }
  if (product.bestSeller) {
    return { label: "پرفروش", tone: "green" };
  }
  return { label: CATEGORIES[product.category].fa, tone: "green" };
}

export function getProductCardPhoto(slug: string): ProductCardPhoto | undefined {
  const entry = PRODUCT_PHOTOS[slug];
  if (!entry) return undefined;
  return {
    src: entry.src,
    fit: entry.fit,
    objectPosition: entry.objectPosition,
    sizes: "(max-width: 680px) 46vw, (max-width: 1120px) 32vw, 340px",
  };
}
