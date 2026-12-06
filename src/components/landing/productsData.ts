import { faNum } from "@/lib/format";
import { LENSES } from "@/lib/options";
import { CATEGORIES, GENDER_FA, getProduct } from "@/lib/products";

const selection: ReadonlyArray<{
  slug: string;
  image: string;
  cardImage?: string;
  heroCover?: boolean;
  shape: string;
  highlight: string;
}> = [
  {
    slug: "zeiss-titanium-round",
    image: "/assets/aistudio/Square-Glasses-Nav-Card-jpg-Photoroom_d7154218.png",
    cardImage: "/assets/aistudio/Elegant_silver-gunmetal_round_eyeglasses-1_96096adb.png",
    heroCover: true,
    shape: "هندسی",
    highlight: "فوق‌سبک زیر ۱۸ گرم · پدهای سیلیکونی ضدحساسیت برای تمام‌روز",
  },
  {
    slug: "fila-polarized-aviator",
    image: "/images/frames/aviator.webp",
    shape: "خلبانی",
    highlight: "عدسی پلاریزه UV400 آینه‌ای · حذف کامل بازتاب جاده و آب",
  },
  {
    slug: "giorgio-valenti-matte-brown",
    image: "/images/landing/brown.webp",
    shape: "مستطیلی",
    highlight: "استات دست‌ساز مات · کنتراست بالا مناسب رانندگی روزانه",
  },
  {
    slug: "sergio-martin-gold-geometric",
    image: "/images/landing/gold.webp",
    shape: "شش‌ضلعی",
    highlight: "فریم طلایی هندسی با عدسی سبز G15 · نمایش طبیعی رنگ‌ها",
  },
  {
    slug: "rossi-black-geometric-sun",
    image: "/images/landing/black-sun.webp",
    shape: "هندسی",
    highlight: "استات صیقلی مشکی با عدسی سایه‌روشن · مینیمال و همه‌کاره",
  },
  {
    slug: "elderado-black-geometric",
    image: "/images/frames/square.webp",
    shape: "هندسی",
    highlight: "تراش مدرن لبه‌نرم · استات مشکی کلاسیک برای استایل رسمی",
  },
  {
    slug: "vincenzo-cateye-navy-crystal",
    image: "/images/landing/navy.webp",
    shape: "گربه‌ای",
    highlight: "استات کریستال سرمه‌ای شفاف · درخشش عمیق در نور طبیعی",
  },
  {
    slug: "fila-tr-light-rectangle",
    image: "/images/landing/rectangle.webp",
    shape: "مستطیلی",
    highlight: "جنس TR90 فوق‌انعطاف · تقریباً بی‌وزن برای کار و تحرک",
  },
  {
    slug: "focus-blue-control-panto",
    image: "/images/landing/ivory.webp",
    shape: "پنتو",
    highlight: "فیلتر تخصصی نور آبی نمایشگر · کاهش خستگی چشم در کار طولانی",
  },
  {
    slug: "rossi-tortoise-round-sun",
    image: "/images/home-2/atelier-assembled.webp",
    shape: "گرد",
    highlight: "طرح هاوانا لاک‌پشتی با عدسی قهوه‌ای · حس رترو و کیفیت مدرن",
  },
];

export type ShowroomProduct = ReturnType<typeof getShowroomProducts>[number];

export function getShowroomProducts() {
  return selection.map((entry) => {
    const product = getProduct(entry.slug);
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
