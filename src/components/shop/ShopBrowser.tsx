"use client";
import { useCatalog } from "@/lib/useCatalog";

import { useHydrated } from "@/lib/store";
import Link from "next/link";
import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import { CATEGORIES, GENDER_FA, SKIN_TYPES, type CategoryId, type Gender, type SkinType } from "@/lib/products";
import { SHAPE_META, type FrameShape } from "@/lib/shapes";
import { filterShopProducts, getAvailableFacets } from "@/lib/shopFilters";
import { faNum, toman } from "@/lib/format";
import { ProductCard } from "./ProductCard";
import styles from "./shop.module.css";

const SORTS = {
  popular: "محبوب‌ترین",
  new: "جدیدترین",
  cheap: "ارزان‌ترین",
  expensive: "گران‌ترین",
  rating: "بیشترین امتیاز",
};

export function ShopBrowser({
  initialCat,
  discountedOnly = false,
}: {
  initialCat?: CategoryId;
  discountedOnly?: boolean;
}) {
  const PRODUCTS = useCatalog().products;
  const GLOBAL_MAX_PRICE = Math.ceil(Math.max(...PRODUCTS.map((p) => p.price)) / 1_000_000) * 1_000_000;
  const [cat, setCat] = useState<CategoryId | "all">(initialCat ?? "all");
  const [genders, setGenders] = useState<Gender[]>([]);
  const [shapes, setShapes] = useState<FrameShape[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [skins, setSkins] = useState<SkinType[]>([]);
  const [maxPrice, setMaxPrice] = useState(GLOBAL_MAX_PRICE);
  const [inStock, setInStock] = useState(false);
  const [saleOnly, setSaleOnly] = useState(false);
  const [sort, setSort] = useState<keyof typeof SORTS>("popular");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState("");
  const hydrated = useHydrated();
  const prefersReducedMotion = useReducedMotion();
  const reducedMotion = hydrated && prefersReducedMotion;

  const facets = useMemo(() => getAvailableFacets(PRODUCTS, cat, discountedOnly), [PRODUCTS, cat, discountedOnly]);

  function selectCategory(nextCat: CategoryId | "all") {
    const nextFacets = getAvailableFacets(PRODUCTS, nextCat, discountedOnly);
    setCat(nextCat);
    setOpen("");
    setGenders((prev) => prev.filter((g) => nextFacets.genders.includes(g)));
    setShapes((prev) => prev.filter((s) => nextFacets.shapes.includes(s)));
    setBrands((prev) => prev.filter((b) => nextFacets.brands.includes(b)));
    setSkins((prev) => (nextCat === "skincare" ? prev.filter((s) => nextFacets.skinTypes.includes(s)) : []));
    setMaxPrice(nextFacets.maxPrice);
  }

  const list = useMemo(() => {
    const filtered = filterShopProducts(PRODUCTS, {
      cat,
      discountedOnly,
      saleOnly,
      query,
      genders,
      shapes,
      brands,
      skins,
      maxPrice,
      inStock,
    });
    const sorted = [...filtered];
    if (sort === "cheap") sorted.sort((a, b) => a.price - b.price);
    if (sort === "expensive") sorted.sort((a, b) => b.price - a.price);
    if (sort === "rating") sorted.sort((a, b) => b.rating - a.rating);
    if (sort === "new") sorted.sort((a, b) => Number(!!b.isNew) - Number(!!a.isNew));
    if (sort === "popular") sorted.sort((a, b) => Number(!!b.bestSeller) - Number(!!a.bestSeller));
    return sorted;
  }, [PRODUCTS, cat, discountedOnly, saleOnly, query, genders, shapes, brands, skins, maxPrice, inStock, sort]);

  const toggle = <T,>(arr: T[], v: T, set: (a: T[]) => void) =>
    set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const activeFilterCount =
    genders.length +
    shapes.length +
    brands.length +
    (cat === "skincare" ? skins.length : 0) +
    (inStock ? 1 : 0) +
    (saleOnly ? 1 : 0) +
    (maxPrice < facets.maxPrice ? 1 : 0);

  const reset = () => {
    setGenders([]);
    setShapes([]);
    setBrands([]);
    setSkins([]);
    setMaxPrice(facets.maxPrice);
    setInStock(false);
    setSaleOnly(false);
    setQuery("");
    setOpen("");
  };

  const effectiveMax = Math.min(maxPrice, facets.maxPrice);

  const groups = [
    ...(facets.showGenders ? [["جنسیت", genders.length] as const] : []),
    ...(facets.showShapes ? [["فرم فریم", shapes.length] as const] : []),
    ...(facets.showSkinTypes ? [["نوع پوست", skins.length] as const] : []),
    ...(facets.brands.length > 1 ? [["برند", brands.length] as const] : []),
    ["قیمت", maxPrice < facets.maxPrice ? 1 : 0] as const,
  ];

  const filters = (
    <div
      className={styles.filters}
      role="group"
      aria-label="فیلتر محصولات"
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen("");
      }}
    >
      <div className={styles.filterBar}>
        <span className={styles.filterLabel}>
          <SlidersHorizontal size={17} /> فیلترها
        </span>
        {groups.map(([label, count]) => (
          <button
            key={label}
            type="button"
            aria-expanded={open === label}
            aria-controls="shop-filter-options"
            data-active={count > 0}
            onClick={() => setOpen(open === label ? "" : label)}
          >
            {label}
            {count > 0 && <b>{faNum(count)}</b>}
            <ChevronDown size={15} aria-hidden="true" />
          </button>
        ))}
        <label className={styles.filterStock}>
          فقط موجود
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => setInStock(e.target.checked)}
            className="size-4 accent-[#2f563e]"
          />
        </label>
        {!discountedOnly && facets.hasDiscounted && (
          <label className={styles.filterStock}>
            تخفیف‌دار
            <input
              type="checkbox"
              checked={saleOnly}
              onChange={(e) => setSaleOnly(e.target.checked)}
              className="size-4 accent-[#2f563e]"
            />
          </label>
        )}
        {(activeFilterCount > 0 || query) && (
          <button type="button" className={styles.reset} onClick={reset}>
            <X size={14} /> پاک کردن ({faNum(activeFilterCount + Number(Boolean(query)))})
          </button>
        )}
      </div>
      <div id="shop-filter-options" className={styles.filterChoices} hidden={!open}>
        {open === "جنسیت" &&
          facets.genders.map((g) => (
            <Chip key={g} active={genders.includes(g)} onClick={() => toggle(genders, g, setGenders)}>
              {GENDER_FA[g]}
            </Chip>
          ))}
        {open === "فرم فریم" &&
          facets.shapes.map((s) => (
            <Chip key={s} active={shapes.includes(s)} onClick={() => toggle(shapes, s, setShapes)}>
              {SHAPE_META[s].fa}
            </Chip>
          ))}
        {open === "نوع پوست" &&
          facets.skinTypes.map((t) => (
            <Chip key={t} active={skins.includes(t)} onClick={() => toggle(skins, t, setSkins)}>
              {SKIN_TYPES[t]}
            </Chip>
          ))}
        {open === "برند" &&
          facets.brands.map((b) => (
            <Chip key={b} active={brands.includes(b)} onClick={() => toggle(brands, b, setBrands)}>
              <span className="font-latin text-[10px] tracking-wider">{b}</span>
            </Chip>
          ))}
        {open === "قیمت" && (
          <div className={styles.filterGroup}>
            <label>
              حداکثر قیمت
              <span className="tabular-nums">{toman(effectiveMax)}</span>
            </label>
            <input
              type="range"
              min={500_000}
              max={facets.maxPrice}
              step={250_000}
              value={effectiveMax}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              aria-label="حداکثر قیمت"
            />
          </div>
        )}
      </div>
    </div>
  );

  return (
    <section id="shop-products" className={styles.catalog} aria-labelledby="catalog-title">
      <div className={styles.toolbar}>
        <div>
          <h2 id="catalog-title">{discountedOnly ? "محصولات تخفیف‌دار" : "ویترین ساهور"}</h2>
          <p aria-live="polite">
            {faNum(list.length)} محصول{discountedOnly ? " تخفیف‌دار" : ""}
          </p>
        </div>
        <div className={styles.toolbarActions}>
          <div className={styles.search} role="search">
            <Search size={17} aria-hidden="true" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="نام مدل یا برند"
              type="search"
              aria-label="جستجوی محصولات"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as keyof typeof SORTS)}
            className={styles.control}
            aria-label="مرتب‌سازی"
          >
            {Object.entries(SORTS).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {discountedOnly && (
        <div className={styles.offerView}>
          <span>تخفیف‌های موجود</span>
          <Link href="/shop#shop-products">مشاهدهٔ همهٔ محصولات</Link>
        </div>
      )}

      <div className={styles.categories} role="group" aria-label="دسته‌بندی محصولات">
        {(
          [
            "all",
            ...(Object.keys(CATEGORIES) as CategoryId[]).filter(
              (id) => id === cat || PRODUCTS.some((p) => p.category === id),
            ),
          ] as (CategoryId | "all")[]
        ).map((id) => (
          <button type="button" key={id} aria-pressed={cat === id} onClick={() => selectCategory(id)}>
            {cat === id && (
              <motion.span
                layoutId={reducedMotion ? undefined : "catalog-category"}
                className={styles.categoryIndicator}
              />
            )}
            <span>{id === "all" ? "همه" : CATEGORIES[id].fa}</span>
          </button>
        ))}
      </div>

      {filters}
      <div>
        {list.length === 0 ? (
          <div className={styles.empty}>
            <p>محصولی با این فیلترها پیدا نشد.</p>
            <button type="button" onClick={reset}>
              پاک کردن فیلترها
            </button>
          </div>
        ) : (
          <div className={styles.productList}>
            {list.map((product, index) => (
              <motion.div
                layout={reducedMotion ? false : "position"}
                key={product.slug}
                initial={reducedMotion ? false : { opacity: 0, y: 9 }}
                animate={{ opacity: 1, y: 0 }}
                transition={reducedMotion ? { duration: 0 } : { duration: 0.25, delay: Math.min(index, 5) * 0.028 }}
              >
                <ProductCard product={product} optical />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active} className={styles.chip}>
      {children}
    </button>
  );
}
