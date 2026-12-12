"use client";
import {useCatalog} from "@/lib/useCatalog";


import { useHydrated } from "@/lib/store";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import {
  CATEGORIES,
  GENDER_FA,

  SKIN_TYPES,
  type CategoryId,
  type Gender,
  type SkinType,
} from "@/lib/products";
import { SHAPE_META, type FrameShape } from "@/lib/shapes";
import { filterShopProducts, getAvailableFacets } from "@/lib/shopFilters";
import { faNum } from "@/lib/format";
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
  const PRODUCTS=useCatalog().products;
  const GLOBAL_MAX_PRICE =
  Math.ceil(Math.max(...PRODUCTS.map((p) => p.price)) / 1_000_000) * 1_000_000;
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
  const dialog = useRef<HTMLDialogElement>(null);
  const hydrated = useHydrated();
  const prefersReducedMotion = useReducedMotion();
  const reducedMotion = hydrated && prefersReducedMotion;

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) dialog.current?.close();
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  const facets = useMemo(
    () => getAvailableFacets(PRODUCTS, cat, discountedOnly),
    [PRODUCTS, cat, discountedOnly],
  );

  function selectCategory(nextCat: CategoryId | "all") {
    const nextFacets = getAvailableFacets(PRODUCTS, nextCat, discountedOnly);
    setCat(nextCat);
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
  };

  const effectiveMax = Math.min(maxPrice, facets.maxPrice);

  const filters = (
    <div className={styles.filters}>
      {facets.showGenders && (
        <FilterGroup title="جنسیت" startOpen>
          {facets.genders.map((g) => (
            <Chip key={g} active={genders.includes(g)} onClick={() => toggle(genders, g, setGenders)}>
              {GENDER_FA[g]}
            </Chip>
          ))}
        </FilterGroup>
      )}
      {facets.showShapes && (
        <FilterGroup title="فرم فریم" startOpen>
          {facets.shapes.map((s) => (
            <Chip key={s} active={shapes.includes(s)} onClick={() => toggle(shapes, s, setShapes)}>
              {SHAPE_META[s].fa}
            </Chip>
          ))}
        </FilterGroup>
      )}
      {facets.showSkinTypes && (
        <FilterGroup title="نوع پوست (مراقبت پوست)" startOpen>
          {facets.skinTypes.map((t) => (
            <Chip key={t} active={skins.includes(t)} onClick={() => toggle(skins, t, setSkins)}>
              {SKIN_TYPES[t]}
            </Chip>
          ))}
        </FilterGroup>
      )}
      {facets.brands.length > 1 && (
        <FilterGroup title="برند">
          {facets.brands.map((b) => (
            <Chip key={b} active={brands.includes(b)} onClick={() => toggle(brands, b, setBrands)}>
              <span className="font-latin text-[10px] tracking-wider">{b}</span>
            </Chip>
          ))}
        </FilterGroup>
      )}
      <div className={styles.filterGroup}>
        <label>
          حداکثر قیمت
          <span className="tabular-nums">{faNum((effectiveMax / 1_000_000).toFixed(1))} میلیون</span>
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
      <label className={styles.filterStock}>
        فقط کالاهای موجود
        <input
          type="checkbox"
          checked={inStock}
          onChange={(e) => setInStock(e.target.checked)}
          className="size-4 accent-[#2f563e]"
        />
      </label>
      {!discountedOnly && facets.hasDiscounted && (
        <label className={styles.filterStock}>
          فقط کالاهای تخفیف‌دار
          <input
            type="checkbox"
            checked={saleOnly}
            onChange={(e) => setSaleOnly(e.target.checked)}
            className="size-4 accent-[#2f563e]"
          />
        </label>
      )}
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
          <button
            type="button"
            onClick={() => dialog.current?.showModal()}
            className={`${styles.control} ${styles.mobileFilters}`}
          >
            <SlidersHorizontal size={16} aria-hidden="true" />
            فیلترها{activeFilterCount > 0 ? ` (${faNum(activeFilterCount)})` : ""}
          </button>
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
        {(["all", ...Object.keys(CATEGORIES)] as (CategoryId | "all")[]).map((id) => (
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

      <div className={styles.results}>
        <aside className={styles.side} aria-label="فیلتر محصولات">
          <div className={styles.filterHeader}>
            <span>فیلترها</span>
            {activeFilterCount > 0 && (
              <button type="button" onClick={reset}>
                پاک کردن ({faNum(activeFilterCount)})
              </button>
            )}
          </div>
          {filters}
        </aside>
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
                  transition={
                    reducedMotion ? { duration: 0 } : { duration: 0.25, delay: Math.min(index, 5) * 0.028 }
                  }
                >
                  <ProductCard product={product} optical />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      <dialog ref={dialog} className={styles.mobileDialog} aria-labelledby="shop-filter-title">
        <div className={styles.filterHeader}>
          <h2 id="shop-filter-title">فیلتر محصولات</h2>
          <button type="button" onClick={reset}>
            پاک کردن فیلترها
          </button>
          <button type="button" onClick={() => dialog.current?.close()} aria-label="بستن فیلترها">
            <X size={20} />
          </button>
        </div>
        {filters}
        <button type="button" onClick={() => dialog.current?.close()} className={styles.applyFilters}>
          نمایش {faNum(list.length)} محصول
        </button>
      </dialog>
    </section>
  );
}

function FilterGroup({
  title,
  children,
  startOpen = false,
}: {
  title: string;
  children: React.ReactNode;
  startOpen?: boolean;
}) {
  return (
    <details className={styles.filterGroup} open={startOpen}>
      <summary>{title}</summary>
      <div className={styles.filterChoices}>{children}</div>
    </details>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active} className={styles.chip}>
      {children}
    </button>
  );
}
