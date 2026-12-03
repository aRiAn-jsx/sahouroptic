"use client";

import Link from "next/link";
import { useRef } from "react";
import { Heart, Plus } from "lucide-react";
import type { Product } from "@/lib/products";
import { CATEGORIES, SKIN_TYPES } from "@/lib/products";
import { toman } from "@/lib/format";
import { useHydrated, useShop } from "@/lib/store";
import { ProductThumb } from "./ProductThumb";

export function ProductCard({ product }: { product: Product }) {
  const ref = useRef<HTMLDivElement>(null);
  const glare = useRef<HTMLDivElement>(null);
  const hydrated = useHydrated();
  const wished = useShop((s) => s.wishlist.includes(product.slug));
  const toggleWish = useShop((s) => s.toggleWish);
  const add = useShop((s) => s.add);

  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${-y * 12}deg) rotateY(${x * 14}deg)`;
    if (glare.current) {
      glare.current.style.opacity = "1";
      glare.current.style.background = `radial-gradient(circle at ${(x + 0.5) * 100}% ${(y + 0.5) * 100}%, rgba(133,145,99,0.14), transparent 55%)`;
    }
  };
  const onLeave = () => {
    if (ref.current) ref.current.style.transform = "perspective(900px) rotateX(0) rotateY(0)";
    if (glare.current) glare.current.style.opacity = "0";
  };

  const discount = product.oldPrice
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : 0;

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="tilt-card group relative flex flex-col overflow-hidden rounded-3xl border border-line bg-panel"
    >
      <div ref={glare} className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300" />
      <Link href={`/shop/${product.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-preview">
        <div
          className="absolute inset-0 opacity-40 transition-opacity duration-500 group-hover:opacity-70"
          style={{
            background: `radial-gradient(circle at 50% 65%, ${product.accent}55, transparent 62%)`,
          }}
        />
        <div className="tilt-pop absolute inset-0 grid place-items-center p-8 transition-transform duration-700 ease-[var(--ease-lens)] group-hover:scale-110">
          <ProductThumb product={product} />
        </div>
        <div className="absolute right-3 top-3 flex gap-1.5">
          {product.isNew && <span className="rounded-full bg-fg px-2.5 py-1 text-[10px] font-black text-canvas">جدید</span>}
          {discount > 0 && <span className="rounded-full bg-ember px-2.5 py-1 text-[10px] font-black text-canvas">٪{discount.toLocaleString("fa-IR")} تخفیف</span>}
          {!product.inStock && <span className="rounded-full bg-canvas/85 px-2.5 py-1 text-[10px] text-fg">ناموجود</span>}
        </div>
        {product.look && (
          <span className="font-latin absolute bottom-3 right-3 rounded-full border border-line bg-canvas/85 px-2 py-1 text-[9px] text-mute backdrop-blur">
            3D VIEW
          </span>
        )}
      </Link>
      <button
        type="button"
        onClick={() => toggleWish(product.slug)}
        aria-label="افزودن به علاقه‌مندی"
        className="absolute left-3 top-3 z-20 rounded-full bg-canvas/85 p-2 backdrop-blur transition hover:scale-110"
      >
        <Heart className={`size-4 ${hydrated && wished ? "fill-ember text-ember" : "text-mute"}`} />
      </button>

      <div className="flex flex-1 flex-col gap-2 p-5">
        <div className="flex items-center justify-between text-xs text-mute">
          <span>{CATEGORIES[product.category].fa}</span>
          <span className="font-latin text-[10px]">{product.brand}</span>
        </div>
        <Link href={`/shop/${product.slug}`} className="line-clamp-2 min-h-12 font-bold leading-6 hover:text-fg">
          {product.name}
        </Link>
        <div className="mt-auto flex items-end justify-between pt-3">
          <div>
            {product.oldPrice && <p className="text-xs text-mute line-through">{toman(product.oldPrice)}</p>}
            <p className="font-black">
              {toman(product.price)}
              {product.oldPrice && <span className="mr-1.5 rounded-full bg-olive/12 px-1.5 py-0.5 align-middle text-[10px] font-bold text-iris">قیمت جدید</span>}
            </p>
            {product.skinTypes && <p className="mt-1 text-[11px] text-mute">پوست {product.skinTypes.map((t) => SKIN_TYPES[t]).join("، ")}</p>}
          </div>
          <button
            type="button"
            disabled={!product.inStock}
            onClick={() =>
              add({
                key: product.slug,
                slug: product.slug,
                name: product.name,
                price: product.price,
              })
            }
            aria-label="افزودن به سبد"
            className="grid size-10 place-items-center rounded-full bg-fg text-canvas transition hover:rotate-90 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <Plus className="size-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
