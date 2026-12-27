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
 * Cohesive Warm Travertine & Sage Atelier editorial photography mapped across all 8 catalog products.
 * Every image sits creatively on natural porous travertine limestone with matching studio lighting.
 */
const PRODUCT_PHOTOS: Record<string, { src: string; fit: "cover" | "contain" | "studio"; objectPosition?: string }> = {
  "zeiss-titanium-panto": {
    src: "/images/products/zeiss-titanium-panto/stone.webp",
    fit: "cover",
    objectPosition: "center 42%",
  },
  "esprit-metal-rect": {
    src: "/images/products/esprit-metal-rect/stone.webp",
    fit: "cover",
    objectPosition: "center 42%",
  },
  "eldorado-gold-cateye": {
    src: "/images/products/eldorado-gold-cateye/stone.webp",
    fit: "cover",
    objectPosition: "center 42%",
  },
  "smartini-amber-cateye": {
    src: "/images/products/smartini-amber-cateye/stone.webp",
    fit: "cover",
    objectPosition: "center 40%",
  },
  "rossi-gold-navigator": {
    src: "/images/products/rossi-gold-navigator/stone.webp",
    fit: "cover",
    objectPosition: "center 40%",
  },
  "aj-plum-aviator": {
    src: "/images/products/aj-plum-aviator/stone.webp",
    fit: "cover",
    objectPosition: "center 44%",
  },
  "rossi-obsidian-blue": {
    src: "/images/products/rossi-obsidian-blue/stone.webp",
    fit: "cover",
    objectPosition: "center 44%",
  },
  "smartini-bronze-geometric": {
    src: "/images/products/smartini-bronze-geometric/stone.webp",
    fit: "cover",
    objectPosition: "center 44%",
  },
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
