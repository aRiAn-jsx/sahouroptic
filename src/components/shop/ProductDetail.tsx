"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useState } from "react";
import { Check, FoldVertical, Heart, Paintbrush, Ruler, ShieldCheck, ShoppingBag, Truck } from "lucide-react";
import type { Product } from "@/lib/products";
import { CATEGORIES, GENDER_FA, SKIN_TYPES } from "@/lib/products";
import { LENSES, type LensId } from "@/lib/options";
import { SHAPE_META } from "@/lib/shapes";
import { faNum, toman } from "@/lib/format";
import { useHydrated, useShop } from "@/lib/store";
import { ProductThumb } from "./ProductThumb";
import type { ViewAngle } from "../three/ViewerScene";

const ViewerScene = dynamic(() => import("../three/ViewerScene"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full place-items-center">
      <div className="size-14 animate-spin rounded-full border-2 border-black/10 border-t-iris" />
    </div>
  ),
});

const OPTICAL_UPGRADES: LensId[] = ["clear", "blue"];

export function ProductDetail({ product }: { product: Product }) {
  const [angle, setAngle] = useState<ViewAngle>("free");
  const [fold, setFold] = useState(false);
  const [lens, setLens] = useState<LensId>(product.look?.lens ?? "clear");
  const hydrated = useHydrated();
  const wished = useShop((s) => s.wishlist.includes(product.slug));
  const toggleWish = useShop((s) => s.toggleWish);
  const add = useShop((s) => s.add);

  const isOptical = product.look && !LENSES[product.look.lens].sun;
  const lensExtra = isOptical && lens !== product.look!.lens ? LENSES[lens].price : 0;
  const price = product.price + lensExtra;
  const config = product.look ? { ...product.look, lens } : undefined;
  const [lw, br, tl] = product.size.split("-");

  const customizeHref = product.look
    ? `/configurator?${new URLSearchParams({
        s: product.look.shape,
        f: product.look.finish,
        c: product.look.frameColor.slice(1),
        t: product.look.templeColor.slice(1),
        l: lens,
      })}`
    : "/configurator";

  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-5 pt-28 lg:grid-cols-[1.25fr_1fr]">
      {/* viewer */}
      <div className="lg:sticky lg:top-24 lg:h-[calc(100svh-8rem)]">
        <div className="relative h-[55svh] overflow-hidden rounded-[2rem] bg-[#eef0e6] lg:h-full">
          {config ? (
            <ViewerScene config={config} angle={angle} spin={angle === "free"} fold={fold ? 1 : 0} background="#eef0e6" />
          ) : (
            <div className="grid h-full place-items-center bg-preview">
              <ProductThumb product={product} className="scale-150" />
            </div>
          )}
          {config && (
            <>
              <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1 rounded-full bg-canvas/80 p-1 backdrop-blur">
                {(
                  [
                    ["front", "جلو"],
                    ["side", "کنار"],
                    ["top", "بالا"],
                    ["free", "۳۶۰°"],
                  ] as [ViewAngle, string][]
                ).map(([a, l]) => (
                  <button
                    key={a}
                    onClick={() => setAngle(a)}
                    className={`rounded-full px-3.5 py-1.5 text-xs transition ${angle === a ? "bg-fg font-bold text-canvas" : "text-mute hover:text-fg"}`}
                  >
                    {l}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setFold((f) => !f)}
                className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-canvas/80 px-3.5 py-2 text-xs backdrop-blur"
              >
                <FoldVertical className="size-4" /> {fold ? "باز کردن دسته‌ها" : "تا کردن دسته‌ها"}
              </button>
              <span className="font-latin absolute right-5 top-5 text-[10px] text-canvas/75">DRAG TO ROTATE</span>
            </>
          )}
        </div>
      </div>

      {/* info */}
      <div className="pb-10">
        <nav className="mb-6 flex gap-2 text-xs text-mute">
          <Link href="/shop" className="hover:text-fg">فروشگاه</Link> /
          <Link href={`/shop?cat=${product.category}`} className="hover:text-fg">{CATEGORIES[product.category].fa}</Link>
        </nav>
        <p className="font-latin text-xs text-iris">{product.brand}</p>
        <h1 className="mt-3 text-3xl font-black leading-tight sm:text-4xl">{product.name}</h1>
        <div className="mt-4 flex items-center gap-3 text-sm text-mute">
          <span className="text-sun">★ {faNum(product.rating)}</span>
          <span>·</span>
          <span>{GENDER_FA[product.gender]}</span>
          <span>·</span>
          <span className={product.inStock ? "text-mint" : "text-ember"}>{product.inStock ? "موجود در گالری" : "ناموجود"}</span>
        </div>

        <div className="mt-8 flex items-end gap-4">
          <p className="text-3xl font-black">{toman(price)}</p>
          {product.oldPrice && <span className="mb-1 rounded-full bg-olive/12 px-2.5 py-1 text-xs font-bold text-iris">قیمت جدید</span>}
          {product.oldPrice && <p className="pb-1 text-mute line-through">{toman(product.oldPrice)}</p>}
        </div>

        <p className="mt-6 leading-8 text-mute">{product.description}</p>

        {isOptical && (
          <div className="mt-8">
            <p className="mb-3 text-sm font-bold">نوع عدسی</p>
            <div className="grid grid-cols-2 gap-2">
              {OPTICAL_UPGRADES.map((l) => (
                <button
                  key={l}
                  onClick={() => setLens(l)}
                  className={`rounded-2xl border p-4 text-right transition ${lens === l ? "border-fg bg-fg/[0.06]" : "border-line hover:border-fg/20"}`}
                >
                  <p className="text-sm font-bold">{LENSES[l].fa}</p>
                  <p className="mt-1 text-xs text-mute">{l === product.look!.lens ? "همراه فریم" : `+${toman(LENSES[l].price)}`}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8 flex gap-3">
          <button
            disabled={!product.inStock}
            onClick={() =>
              add({
                key: `${product.slug}-${lens}`,
                slug: product.slug,
                name: product.name,
                price,
                config,
                note: isOptical ? `عدسی ${LENSES[lens].fa}` : undefined,
              })
            }
            className="prism-bg flex flex-1 items-center justify-center gap-2 rounded-2xl py-4 font-black text-canvas transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ShoppingBag className="size-5" />
            {product.inStock ? "افزودن به سبد خرید" : "ناموجود — خبرم کن"}
          </button>
          <button
            onClick={() => toggleWish(product.slug)}
            aria-label="علاقه‌مندی"
            className="grid size-14 place-items-center rounded-2xl border border-line transition hover:border-fg/30"
          >
            <Heart className={`size-5 ${hydrated && wished ? "fill-ember text-ember" : ""}`} />
          </button>
        </div>

        {product.look && (
          <Link
            href={customizeHref}
            className="mt-3 flex items-center justify-center gap-2 rounded-2xl border border-dashed border-iris/40 py-3.5 text-sm text-iris transition hover:bg-iris/10"
          >
            <Paintbrush className="size-4" /> شخصی‌سازی رنگ و عدسی در طراح سه‌بعدی
          </Link>
        )}

        {product.look && (
          <div className="mt-10 rounded-3xl border border-line p-6">
            <p className="mb-5 flex items-center gap-2 text-sm font-bold"><Ruler className="size-4" /> ابعاد فریم (میلی‌متر)</p>
            <div className="grid grid-cols-3 gap-3 text-center">
              {[
                ["عرض عدسی", lw],
                ["پل بینی", br],
                ["طول دسته", tl ?? "—"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-2xl bg-panel p-4">
                  <p className="text-2xl font-black">{faNum(v)}</p>
                  <p className="mt-1 text-xs text-mute">{k}</p>
                </div>
              ))}
            </div>
            <dl className="mt-6 grid grid-cols-2 gap-y-3 text-sm">
              <dt className="text-mute">فرم</dt><dd>{SHAPE_META[product.look.shape].fa}</dd>
              <dt className="text-mute">جنس</dt><dd>{product.material}</dd>
              <dt className="text-mute">عدسی</dt><dd>{LENSES[lens].fa}</dd>
              <dt className="text-mute">مناسب صورت</dt>
              <dd>{SHAPE_META[product.look.shape].faces.map((f) => ({ round: "گرد", oval: "بیضی", square: "مربعی", heart: "قلبی", diamond: "الماسی" })[f]).join("، ")}</dd>
            </dl>
          </div>
        )}

        {product.skinTypes && (
          <dl className="mt-10 grid grid-cols-2 gap-y-3 rounded-3xl border border-line p-6 text-sm">
            <dt className="text-mute">مناسب پوست</dt>
            <dd>{product.skinTypes.map((t) => SKIN_TYPES[t]).join("، ")}</dd>
            {product.spf && (<><dt className="text-mute">ضریب محافظت</dt><dd dir="ltr" className="text-right">SPF {product.spf}</dd></>)}
            <dt className="text-mute">حجم</dt>
            <dd>{product.size}</dd>
            <dt className="text-mute">بافت</dt>
            <dd>{product.material}</dd>
          </dl>
        )}

        <ul className="mt-8 space-y-3 text-sm text-mute">
          <li className="flex items-center gap-3"><Truck className="size-4 text-sun" /> ارسال به سراسر ایران پس از هماهنگی سفارش</li>
          <li className="flex items-center gap-3"><ShieldCheck className="size-4 text-sun" /> ضمانت اصالت و ۷ روز مهلت بازگشت</li>
          <li className="flex items-center gap-3"><Check className="size-4 text-sun" /> تنظیم رایگان فریم در گالری مشهد</li>
        </ul>
      </div>
    </div>
  );
}
