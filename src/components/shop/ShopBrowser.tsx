"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { SlidersHorizontal, X } from "lucide-react";
import { BRANDS, CATEGORIES, GENDER_FA, PRODUCTS, SKIN_TYPES, isAvailableOffer, type CategoryId, type Gender, type SkinType } from "@/lib/products";
import { SHAPE_META, type FrameShape } from "@/lib/shapes";
import { faNum } from "@/lib/format";
import { ProductCard } from "./ProductCard";

const SORTS = {
  popular: "محبوب‌ترین",
  new: "جدیدترین",
  cheap: "ارزان‌ترین",
  expensive: "گران‌ترین",
  rating: "بیشترین امتیاز",
};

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
  const [panel, setPanel] = useState(false);
  const nightUnavailable = cat === "night" && !PRODUCTS.some((product) => product.category === "night");

  const list = useMemo(() => {
    const out = PRODUCTS.filter(
      (p) =>
        (cat === "all" || p.category === cat) &&
        (!discountedOnly || isAvailableOffer(p)) &&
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
  }, [cat, discountedOnly, genders, shapes, brands, skins, maxPrice, inStock, sort]);

  const toggle = <T,>(arr: T[], v: T, set: (a: T[]) => void) =>
    set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const reset = () => {
    setGenders([]);
    setShapes([]);
    setBrands([]);
    setSkins([]);
    setMaxPrice(15_000_000);
    setInStock(false);
  };

  const filters = (
    <div className="space-y-8">
      <FilterGroup title="جنسیت">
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
      <div>
        <p className="mb-3 flex justify-between text-sm font-bold">
          حداکثر قیمت
          <span className="font-normal text-mute">{faNum((maxPrice / 1_000_000).toFixed(1))} میلیون</span>
        </p>
        <input
          type="range"
          min={100_000}
          max={15_000_000}
          step={250_000}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#859163]"
        />
      </div>
      <label className="flex cursor-pointer items-center justify-between text-sm font-bold">
        فقط کالاهای موجود
        <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} className="size-4 accent-[#859163]" />
      </label>
      <button onClick={reset} className="text-sm text-mute underline underline-offset-4 hover:text-fg">
        پاک کردن فیلترها
      </button>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-5">
      {discountedOnly && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold">محصولات تخفیف‌دار</h2>
          <Link href="/shop" className="text-sm text-iris underline underline-offset-4">مشاهدهٔ همهٔ محصولات</Link>
        </div>
      )}
      {/* category rail */}
      <div className="-mx-5 mb-8 flex gap-2 overflow-x-auto px-5 pb-2">
        {(["all", ...Object.keys(CATEGORIES)] as (CategoryId | "all")[]).map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={`relative shrink-0 rounded-full border px-5 py-2.5 text-sm transition ${cat === c ? "border-transparent text-canvas" : "border-line text-mute hover:text-fg"}`}
          >
            {cat === c && <motion.span layoutId="cat-pill" className="absolute inset-0 rounded-full bg-fg" />}
            <span className="relative font-bold">{c === "all" ? "همه" : CATEGORIES[c].fa}</span>
          </button>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-28">{filters}</div>
        </aside>

        <div>
          <div className="mb-6 flex items-center justify-between gap-4">
            <p className="text-sm text-mute">{faNum(list.length)} محصول{discountedOnly ? " تخفیف‌دار" : ""}</p>
            <div className="flex items-center gap-2">
              <button onClick={() => setPanel(true)} className="flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm lg:hidden">
                <SlidersHorizontal className="size-4" /> فیلترها
              </button>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as keyof typeof SORTS)}
                className="rounded-full border border-line bg-canvas px-4 py-2 text-sm outline-none"
                aria-label="مرتب‌سازی"
              >
                {Object.entries(SORTS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {list.length === 0 ? (
            <div className="grid h-80 place-items-center rounded-3xl border border-dashed border-line text-center text-mute">
              <div>
                {nightUnavailable ? (
                  <>
                    <p>فعلاً مدلی برای عینک شب ثبت نشده است.</p>
                    <Link href="/booking" className="mt-4 inline-block text-fg underline underline-offset-4">مشاورهٔ انتخاب عدسی</Link>
                  </>
                ) : (
                  <>
                    <p>محصولی با این فیلترها پیدا نشد.</p>
                    <button onClick={reset} className="mt-4 text-fg underline underline-offset-4">پاک کردن فیلترها</button>
                  </>
                )}
              </div>
            </div>
          ) : (
            <motion.div layout className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {list.map((p) => (
                <motion.div layout key={p.slug} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
                  <ProductCard product={p} />
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </div>

      {panel && (
        <div className="fixed inset-0 z-[65] bg-black/60 lg:hidden" onClick={() => setPanel(false)}>
          <div onClick={(e) => e.stopPropagation()} className="absolute inset-x-0 bottom-0 max-h-[85svh] overflow-y-auto rounded-t-3xl border-t border-line bg-canvas-2 p-6">
            <div className="mb-6 flex items-center justify-between">
              <p className="text-lg font-black">فیلترها</p>
              <button onClick={() => setPanel(false)} aria-label="بستن"><X className="size-5" /></button>
            </div>
            {filters}
            <button onClick={() => setPanel(false)} className="mt-8 w-full rounded-2xl bg-fg py-4 font-black text-canvas">
              نمایش {faNum(list.length)} محصول
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-3 text-sm font-bold">{title}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-xs transition ${active ? "border-olive bg-olive/12 text-iris" : "border-line text-mute hover:text-fg"}`}
    >
      {children}
    </button>
  );
}
