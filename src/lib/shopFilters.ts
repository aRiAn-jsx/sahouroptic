import {
  CATEGORIES,
  GENDER_FA,
  SKIN_TYPES,
  isAvailableOffer,
  type CategoryId,
  type Gender,
  type Product,
  type SkinType,
} from "./products";
import { SHAPE_META, type FrameShape } from "./shapes";

export interface FacetOptions {
  genders: Gender[];
  shapes: FrameShape[];
  brands: string[];
  skinTypes: SkinType[];
  showSkinTypes: boolean;
  showShapes: boolean;
  showGenders: boolean;
  maxPrice: number;
  hasDiscounted: boolean;
}

export interface ShopFilterState {
  cat: CategoryId | "all";
  discountedOnly: boolean;
  saleOnly: boolean;
  query: string;
  genders: Gender[];
  shapes: FrameShape[];
  brands: string[];
  skins: SkinType[];
  maxPrice: number;
  inStock: boolean;
}

export function normalizeSearch(value: string): string {
  return value
    .toLowerCase()
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\s‌]+/g, " ")
    .trim();
}

/**
 * Computes only authentic, non-empty filter facets for the active category.
 * Prevents nonsensical filters like "پوست مختلط" from appearing on eyewear categories.
 */
export function getAvailableFacets(
  products: Product[],
  cat: CategoryId | "all",
  discountedOnly = false,
): FacetOptions {
  const scoped = products.filter(
    (p) => (cat === "all" || p.category === cat) && (!discountedOnly || isAvailableOffer(p)),
  );

  const genderOrder = Object.keys(GENDER_FA) as Gender[];
  const presentGenders = new Set(scoped.map((p) => p.gender));
  const genders = genderOrder.filter((g) => presentGenders.has(g));

  const shapeOrder = Object.keys(SHAPE_META) as FrameShape[];
  const presentShapes = new Set(
    scoped.map((p) => p.look?.shape).filter((s): s is FrameShape => Boolean(s)),
  );
  const shapes = shapeOrder.filter((s) => presentShapes.has(s));

  const brands = Array.from(new Set(scoped.map((p) => p.brand))).sort((a, b) =>
    a.localeCompare(b, "en"),
  );

  const showSkinTypes = cat === "skincare";
  const skinOrder = Object.keys(SKIN_TYPES) as SkinType[];
  const presentSkins = new Set(scoped.flatMap((p) => p.skinTypes ?? []));
  const skinTypes = showSkinTypes ? skinOrder.filter((s) => presentSkins.has(s)) : [];

  const maxRaw = scoped.length > 0 ? Math.max(...scoped.map((p) => p.price)) : 25_000_000;
  const maxPrice = Math.ceil(maxRaw / 1_000_000) * 1_000_000;

  return {
    genders,
    shapes,
    brands,
    skinTypes,
    showSkinTypes: showSkinTypes && skinTypes.length > 0,
    showShapes: shapes.length > 1,
    showGenders: genders.length > 1,
    maxPrice,
    hasDiscounted: scoped.some(isAvailableOffer),
  };
}

export function filterShopProducts(products: Product[], state: ShopFilterState): Product[] {
  const terms = normalizeSearch(state.query).split(" ").filter(Boolean);
  const activeSkins = state.cat === "skincare" ? state.skins : [];

  return products.filter(
    (p) =>
      (state.cat === "all" || p.category === state.cat) &&
      ((!state.discountedOnly && !state.saleOnly) || isAvailableOffer(p)) &&
      terms.every((term) =>
        normalizeSearch(`${p.name} ${p.brand} ${p.material} ${CATEGORIES[p.category].fa}`).includes(term),
      ) &&
      (!state.genders.length || state.genders.includes(p.gender)) &&
      (!state.shapes.length || (p.look && state.shapes.includes(p.look.shape))) &&
      (!state.brands.length || state.brands.includes(p.brand)) &&
      (!activeSkins.length || (p.skinTypes?.some((t) => activeSkins.includes(t)) ?? false)) &&
      p.price <= state.maxPrice &&
      (!state.inStock || p.inStock),
  );
}
