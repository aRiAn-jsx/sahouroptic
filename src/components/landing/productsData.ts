import { faNum } from "@/lib/format";
import { LENSES } from "@/lib/options";
import { CATEGORIES, GENDER_FA, PRODUCTS } from "@/lib/products";

const selection: ReadonlyArray<{
  slug: string;
  image: string;
  cardImage?: string;
  heroCover?: boolean;
  shape: string;
  highlight: string;
}> = [
  {
    slug: "zeiss-titanium-panto",
    image: "/images/products/zeiss-titanium-panto/cutout.png",
    cardImage: "/images/products/zeiss-titanium-panto/stone.webp",
    shape: "پنتو",
    highlight: "تیتانیوم خالص آلمانی فوق‌سبک · اتصال دوشاخه و پد بینی طلایی ضدحساسیت",
  },
  {
    slug: "rossi-obsidian-blue",
    image: "/images/products/rossi-obsidian-blue/cutout.png",
    cardImage: "/images/products/rossi-obsidian-blue/stone.webp",
    shape: "مستطیلی تخت",
    highlight: "استات مشکی براق دست‌تراش با قفل طلایی · عدسی CR39 آبی گرادیانت UV400",
  },
  {
    slug: "smartini-amber-cateye",
    image: "/images/products/smartini-amber-cateye/cutout.png",
    cardImage: "/images/products/smartini-amber-cateye/stone.webp",
    shape: "گربه‌ای",
    highlight: "استات نیمه‌شفاف کهربایی با دستهٔ طلایی نگین‌دار · عدسی قهوه‌ای گرادیانت",
  },
  {
    slug: "rossi-gold-navigator",
    image: "/images/products/rossi-gold-navigator/cutout.png",
    cardImage: "/images/products/rossi-gold-navigator/stone.webp",
    shape: "مستطیلی",
    highlight: "قاب فلزی طلایی با دسته‌های شیاردار · عدسی شامپاینی گرادیانت UV400",
  },
  {
    slug: "esprit-metal-rect",
    image: "/images/products/esprit-metal-rect/cutout.png",
    cardImage: "/images/products/esprit-metal-rect/stone.webp",
    shape: "مستطیلی",
    highlight: "استیل ضدزنگ سبک مشکی مات · طراحی مینیمال و بادوام برای استفادهٔ روزمره",
  },
  {
    slug: "aj-plum-aviator",
    image: "/images/products/aj-plum-aviator/cutout.png",
    cardImage: "/images/products/aj-plum-aviator/stone.webp",
    shape: "خلبانی",
    highlight: "استات دورنگ آلبالویی-کهربایی با پل دوتایی · عدسی یاسی گرادیانت UV400",
  },
  {
    slug: "eldorado-gold-cateye",
    image: "/images/products/eldorado-gold-cateye/cutout.png",
    cardImage: "/images/products/eldorado-gold-cateye/stone.webp",
    shape: "گربه‌ای",
    highlight: "فریم فلزی مشکی-طلایی با مهرهٔ کروی روی لولا · ظریف و سازگار با عدسی طبی",
  },
  {
    slug: "smartini-bronze-geometric",
    image: "/images/products/smartini-bronze-geometric/cutout.png",
    cardImage: "/images/products/smartini-bronze-geometric/stone.webp",
    shape: "هندسی",
    highlight: "قاب فلزی اورسایز برنزی آنتیک · عدسی قهوه‌ای گرادیانت روشن UV400",
  },
];

export type ShowroomProduct = ReturnType<typeof getShowroomProducts>[number];

export function getShowroomProducts(products = PRODUCTS) {
  return selection.map((entry) => {
    const product = products.find((p) => p.slug === entry.slug);
    if (!product) throw new Error(`Missing landing product: ${entry.slug}`);
    const discountPct =
      product.oldPrice && product.oldPrice > product.price
        ? Math.round((1 - product.price / product.oldPrice) * 100)
        : null;

    const badge = discountPct
      ? `${faNum(discountPct)}٪ تخفیف`
      : product.isNew
        ? "جدید"
        : product.bestSeller
          ? "پرفروش"
          : "منتخب";

    const badgeTone = discountPct ? "sale" : product.isNew ? "new" : "featured";

    return {
      ...entry,
      name: product.name,
      brand: product.brand,
      category: CATEGORIES[product.category].fa,
      gender: GENDER_FA[product.gender],
      material: product.material,
      size: product.size,
      lens: product.look ? LENSES[product.look.lens].fa : undefined,
      description: product.description,
      price: product.price,
      oldPrice: product.oldPrice,
      rating: product.rating,
      accent: product.accent,
      badge,
      badgeTone,
      inStock: product.inStock,
    };
  });
}

export function modelNumber(position: number) {
  return String(position + 1).padStart(2, "0");
}
