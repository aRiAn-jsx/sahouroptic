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
    slug: "lindberg-air-titanium-morten",
    image: "/assets/aistudio/Square-Glasses-Nav-Card-jpg-Photoroom_d7154218.png",
    cardImage: "/assets/aistudio/Elegant_silver-gunmetal_round_eyeglasses-1_96096adb.png",
    heroCover: true,
    shape: "گرد",
    highlight: "سیم تیتانیوم پزشکی بدون پیچ · فوق‌سبک و ضدحساسیت برای استفادهٔ تمام‌روز",
  },
  {
    slug: "rayban-aviator-rb3025",
    image: "/images/frames/aviator.webp",
    shape: "خلبانی",
    highlight: "عدسی شیشه‌ای ضدخش UV400 · مدل کلاسیک خلبانی در سایز استاندارد ۵۸",
  },
  {
    slug: "persol-po0649-havana",
    image: "/images/landing/brown.webp",
    shape: "مستطیلی",
    highlight: "استات دست‌ساز ایتالیایی با سیستم Meflecto · کنتراست بالا برای رانندگی",
  },
  {
    slug: "cartier-ct0092o-rimless",
    image: "/images/landing/gold.webp",
    shape: "شش‌ضلعی",
    highlight: "روکش طلا با حکاکی C de Cartier · ظرافت لوکس و تعادل کامل",
  },
  {
    slug: "prada-symbole-spr17w",
    image: "/images/landing/black-sun.webp",
    shape: "هندسی",
    highlight: "استات مشکی صیقلی با نشان مثلثی پرادا · طراحی مدرن و چشمگیر",
  },
  {
    slug: "tom-ford-tf5401-optical",
    image: "/images/frames/square.webp",
    shape: "هندسی",
    highlight: "استات ایتالیایی با نشان طلایی T · ایستایی دقیق برای استایل رسمی",
  },
  {
    slug: "saint-laurent-sl276-mica",
    image: "/images/landing/navy.webp",
    shape: "گربه‌ای",
    highlight: "گربه‌ای مدرن ساخت ایتالیا · محافظت کامل UV با خطوط تیز و شیک",
  },
  {
    slug: "oakley-holbrook-oo9102",
    image: "/images/landing/rectangle.webp",
    shape: "مستطیلی",
    highlight: "بدنهٔ سبک O-Matter با عدسی پلاریزهٔ Prizm · وضوح بالا در آفتاب",
  },
  {
    slug: "oliver-peoples-omalley-ov5183",
    image: "/images/landing/ivory.webp",
    shape: "پنتو",
    highlight: "استات دست‌ساز ژاپنی با فرم اصیل P3 · سبک، کلاسیک و ماندگار",
  },
  {
    slug: "moscot-lemtosh-optical",
    image: "/images/home-2/atelier-assembled.webp",
    shape: "گرد",
    highlight: "استات ایتالیایی ضخیم با پرچ‌های الماسی · نماد اصیل عینک‌های کلاسیک",
  },
];

export type ShowroomProduct = ReturnType<typeof getShowroomProducts>[number];

export function getShowroomProducts(products=PRODUCTS) {
  return selection.map((entry) => {
    const product = products.find(p=>p.slug===entry.slug);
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
