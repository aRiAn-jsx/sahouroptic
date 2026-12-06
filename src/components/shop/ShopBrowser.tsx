"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { BRANDS, CATEGORIES, GENDER_FA, PRODUCTS, SKIN_TYPES, isAvailableOffer, type CategoryId, type Gender, type SkinType } from "@/lib/products";
import { SHAPE_META, type FrameShape } from "@/lib/shapes";
import { faNum } from "@/lib/format";
import { getShowroomProducts } from "@/components/landing/productsData";
import { ProductCard } from "./ProductCard";
import styles from "./shop.module.css";

const SORTS = {
  popular: "محبوب‌ترین",
  new: "جدیدترین",
  cheap: "ارزان‌ترین",
  expensive: "گران‌ترین",
  rating: "بیشترین امتیاز",
};

const catalogPhotos = new Map(
  getShowroomProducts()
    // The showroom's Rossi preview has a different lens tint from this catalog item.
    .filter((product) => product.slug !== "rossi-tortoise-round-sun")
    .map((product) => [product.slug, {
      src: product.cardImage ?? product.image,
      fit: product.cardImage ? "cover" as const : "contain" as const,
      sizes: "(max-width: 680px) 44vw, (max-width: 1023px) 30vw, 350px",
    }]),
);

function normalizeSearch(value: string) {
  return value.toLowerCase().replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/[\s‌]+/g, " ").trim();
}

export function ShopBrowser({ initialCat, discountedOnly = false }: {
  initialCat?: CategoryId;
  discountedOnly?: boolean;
}) {
  const [cat, setCat] = useState<CategoryId | "all">(initialCat ?? "all");
  const [genders, setGenders] = useState<Gender[]>([]);
  const [shapes, setShapes] = useState<FrameShape[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [skins, setSkins] = useState<SkinType[]>([]);
  const [maxPrice, setMaxPrice] = useState(15_000_000);
  const [inStock, setInStock] = useState(false);
  const [sort, setSort] = useState<keyof typeof SORTS>("popular");
  const [query, setQuery] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) dialog.current?.close();
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);
  const nightUnavailable = cat === "night" && !PRODUCTS.some((product) => product.category === "night");

  const list = useMemo(() => {
    const terms = normalizeSearch(query).split(" ").filter(Boolean);
    const out = PRODUCTS.filter(
      (p) =>
        (cat === "all" || p.category === cat) &&
        (!discountedOnly || isAvailableOffer(p)) &&
        terms.every((term) => normalizeSearch(`${p.name} ${p.brand} ${p.material} ${CATEGORIES[p.category].fa}`).includes(term)) &&
        (!genders.length || genders.includes(p.gender)) &&
        (!shapes.length || (p.look && shapes.includes(p.look.shape))) &&
        (!brands.length || brands.includes(p.brand)) &&
        (!skins.length || (p.skinTypes?.some((t) => skins.includes(t)) ?? false)) &&
        p.price <= maxPrice &&
        (!inStock || p.inStock),
    );
    const s = [...out];
    if (sort === "cheap") s.sort((a, b) => a.price - b.price);
    if (sort === "expensive") s.sort((a, b) => b.price - a.price);
    if (sort === "rating") s.sort((a, b) => b.rating - a.rating);
    if (sort === "new") s.sort((a, b) => Number(!!b.isNew) - Number(!!a.isNew));
    if (sort === "popular") s.sort((a, b) => Number(!!b.bestSeller) - Number(!!a.bestSeller));
    return s;
  }, [cat, discountedOnly, genders, shapes, brands, skins, maxPrice, inStock, sort, query]);

  const toggle = <T,>(arr: T[], v: T, set: (a: T[]) => void) =>
    set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const reset = () => {
    setGenders([]);
    setShapes([]);
    setBrands([]);
    setSkins([]);
    setMaxPrice(15_000_000);
    setInStock(false);
    setQuery("");
  };

  const filters = (
    <div className={styles.filters}>
      <FilterGroup title="جنسیت" startOpen>
        {(Object.keys(GENDER_FA) as Gender[]).map((g) => (
          <Chip key={g} active={genders.includes(g)} onClick={() => toggle(genders, g, setGenders)}>
            {GENDER_FA[g]}
          </Chip>
        ))}
      </FilterGroup>
      {(cat === "all" || cat === "skincare") && (
        <FilterGroup title="نوع پوست">
          {(Object.keys(SKIN_TYPES) as SkinType[]).map((t) => (
            <Chip key={t} active={skins.includes(t)} onClick={() => toggle(skins, t, setSkins)}>
              {SKIN_TYPES[t]}
            </Chip>
          ))}
        </FilterGroup>
      )}
      {cat !== "skincare" && cat !== "accessories" && (
      <FilterGroup title="فرم فریم">
        {(Object.keys(SHAPE_META) as FrameShape[]).map((s) => (
          <Chip key={s} active={shapes.includes(s)} onClick={() => toggle(shapes, s, setShapes)}>
            {SHAPE_META[s].fa}
          </Chip>
        ))}
      </FilterGroup>
      )}
      <FilterGroup title="برند">
        {BRANDS.map((b) => (
          <Chip key={b} active={brands.includes(b)} onClick={() => toggle(brands, b, setBrands)}>
            <span className="font-latin text-[10px] tracking-wider">{b}</span>
          </Chip>
        ))}
      </FilterGroup>
      <div className={styles.filterGroup}>
        <label>
          حداکثر قیمت
          <span>{faNum((maxPrice / 1_000_000).toFixed(1))} میلیون</span>
        </label>
        <input
          type="range"
          min={100_000}
          max={15_000_000}
          step={250_000}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          aria-label="حداکثر قیمت"
        />
      </div>
      <label className={styles.filterStock}>
        فقط کالاهای موجود
        <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} className="size-4 accent-[#859163]" />
      </label>
    </div>
  );

  return (
    <section id="shop-products" className={styles.catalog} aria-labelledby="catalog-title">
      <div className={styles.toolbar}>
        <div>
          <h2 id="catalog-title">{discountedOnly ? "محصولات تخفیف‌دار" : "ویترین ساهور"}</h2>
          <p aria-live="polite">{faNum(list.length)} محصول{discountedOnly ? " تخفیف‌دار" : ""}</p>
        </div>
        <div className={styles.toolbarActions}>
          <div className={styles.search} role="search">
            <Search size={17} aria-hidden="true" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="نام مدل یا برند" type="search" aria-label="جستجوی محصولات" />
          </div>
          <button type="button" onClick={() => dialog.current?.showModal()} className={`${styles.control} ${styles.mobileFilters}`}>
            <SlidersHorizontal size={16} aria-hidden="true" /> فیلترها
          </button>
          <select value={sort} onChange={(e) => setSort(e.target.value as keyof typeof SORTS)} className={styles.control} aria-label="مرتب‌سازی">
            {Object.entries(SORTS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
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
          <button type="button" key={id} aria-pressed={cat === id} onClick={() => setCat(id)}>
            {cat === id && <motion.span layoutId={reducedMotion ? undefined : "catalog-category"} className={styles.categoryIndicator} />}
            <span>{id === "all" ? "همه" : CATEGORIES[id].fa}</span>
          </button>
        ))}
      </div>
      <div className={styles.results}>
        <aside className={styles.side} aria-label="فیلتر محصولات">
          <div className={styles.filterHeader}><span>فیلترها</span><button type="button" onClick={reset}>پاک کردن فیلترها</button></div>
          {filters}
        </aside>
        <div>
          {list.length === 0 ? (
            <div className={styles.empty}>
              <p>{nightUnavailable ? "فعلاً مدلی برای عینک شب ثبت نشده است." : "محصولی با این فیلترها پیدا نشد."}</p>
              {nightUnavailable ? <Link href="/booking?service=lens">مشاورهٔ انتخاب عدسی</Link> : <button type="button" onClick={reset}>پاک کردن فیلترها</button>}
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
                  <ProductCard product={product} photo={catalogPhotos.get(product.slug)} optical />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
      <dialog ref={dialog} className={styles.mobileDialog} aria-labelledby="shop-filter-title">
        <div className={styles.filterHeader}>
          <h2 id="shop-filter-title">فیلتر محصولات</h2>
          <button type="button" onClick={reset}>پاک کردن فیلترها</button>
          <button type="button" onClick={() => dialog.current?.close()} aria-label="بستن فیلترها"><X size={20} /></button>
        </div>
        {filters}
        <button type="button" onClick={() => dialog.current?.close()} className={styles.applyFilters}>
          نمایش {faNum(list.length)} محصول
        </button>
      </dialog>
    </section>
  );
}

function FilterGroup({ title, children, startOpen = false }: {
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
  return <button type="button" onClick={onClick} aria-pressed={active} className={styles.chip}>{children}</button>;
}
