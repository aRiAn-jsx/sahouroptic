import type { GlassesConfig } from "./options";

export type CategoryId = "sunglasses" | "optical" | "night" | "kids" | "blue-control" | "skincare" | "accessories";
export type SkinType = "dry" | "oily" | "combination" | "sensitive" | "normal";

export const SKIN_TYPES: Record<SkinType, string> = {
  dry: "خشک",
  oily: "چرب",
  combination: "مختلط",
  sensitive: "حساس",
  normal: "نرمال",
};
export type Gender = "men" | "women" | "unisex" | "kids";

export interface Product {
  slug: string;
  name: string;
  brand: string;
  category: CategoryId;
  gender: Gender;
  price: number;
  oldPrice?: number;
  size: string; // lens-bridge-temple
  material: string;
  inStock: boolean;
  isNew?: boolean;
  bestSeller?: boolean;
  rating: number;
  look?: GlassesConfig; // undefined for accessories and skincare
  photos?: string[]; // [stone studio cover, original front, original 3/4 closeup, original showcase]
  icon?: "case" | "cloth" | "spray" | "chain" | "tube" | "bottle";
  skinTypes?: SkinType[];
  spf?: number;
  accent: string; // background accent for cards
  description: string;
}

export const CATEGORIES: Record<
  CategoryId,
  { fa: string; en: string; blurb: string; accent: string }
> = {
  optical: { fa: "عینک طبی", en: "Optical", blurb: "فریم‌های زنانه و مردانه با عدسی دقیق", accent: "#859163" },
  sunglasses: { fa: "عینک آفتابی", en: "Sunglasses", blurb: "UV400 و پلاریزه، برای آفتاب بی‌رحم", accent: "#b8a26a" },
  night: { fa: "عینک شب", en: "Night Eyewear", blurb: "عینک و عدسی برای شرایط کم‌نور", accent: "#807d74" },
  "blue-control": { fa: "بلوکنترل", en: "Blue Control", blurb: "محافظ چشم در برابر نور نمایشگر", accent: "#8a9a8f" },
  kids: { fa: "عینک کودک", en: "Kids", blurb: "فریم‌های انعطاف‌پذیر، فنردار و نشکن", accent: "#a7b97e" },
  skincare: { fa: "ضد آفتاب و مراقبت پوست", en: "Skincare", blurb: "ضد آفتاب تخصصی مناسب چشم حساس و نوع پوست", accent: "#c9b48a" },
  accessories: { fa: "اکسسوری", en: "Accessories", blurb: "قاب، اسپری و دستمال نگهداری عدسی", accent: "#b8c290" },
};

export const GENDER_FA: Record<Gender, string> = {
  men: "مردانه",
  women: "زنانه",
  unisex: "یونیسکس",
  kids: "بچگانه",
};

export const PRODUCTS: Product[] = [
  // 1–3: Optical Eyeglasses
  {
    slug: "zeiss-titanium-panto",
    name: "عینک طبی ZEISS تیتانیوم پنتو",
    brand: "ZEISS",
    category: "optical",
    gender: "unisex",
    price: 14_800_000,
    oldPrice: 16_500_000,
    size: "49-20-145",
    material: "تیتانیوم خالص آلمانی",
    inStock: true,
    isNew: true,
    bestSeller: true,
    rating: 4.9,
    look: { shape: "panto", finish: "matte", frameColor: "#1b1d1f", templeColor: "#1b1d1f", lens: "clear" },
    photos: [
      "/images/products/zeiss-titanium-panto/stone.webp",
      "/assets/aistudio/10_11zon_96701cc7.webp",
      "/assets/aistudio/11_11zon_f367f43a.webp",
      "/assets/aistudio/9_11zon_e2c505ed.webp",
    ],
    accent: "#6e8b74",
    description:
      "فریم طبی فوق‌سبک زایس (Carl Zeiss آلمان) ساخته‌شده از تیتانیوم خالص ضدحساسیت با وزن حدود ۱۵ گرم، طراحی کلاسیک گرد-پنتو، اتصال دوشاخهٔ ظریف در لولا و پد بینی طلایی قابل تنظیم؛ ایده‌آل برای نصب انواع عدسی‌های تک‌دید و تدریجی زایس.",
  },
  {
    slug: "esprit-metal-rect",
    name: "عینک طبی ESPRIT فلزی مستطیلی مشکی",
    brand: "ESPRIT",
    category: "optical",
    gender: "unisex",
    price: 6_400_000,
    oldPrice: 7_200_000,
    size: "53-16-140",
    material: "استیل ضدزنگ سبک",
    inStock: true,
    bestSeller: true,
    rating: 4.8,
    look: { shape: "rectangle", finish: "matte", frameColor: "#1a1b1e", templeColor: "#1a1b1e", lens: "clear" },
    photos: [
      "/images/products/esprit-metal-rect/stone.webp",
      "/assets/aistudio/2__3__11zon_5167454f.webp",
      "/assets/aistudio/1__2__11zon_d073a760.webp",
      "/assets/aistudio/0_11zon_3c8ba86e.webp",
    ],
    accent: "#7d8c7c",
    description:
      "فریم تمام‌دور مستطیلی اسپریت از آلیاژ استیل ضدزنگ سبک با رنگ مشکی مات، پد بینی سیلیکونی ضدلغزش و دسته‌های باریک با سرپوش استات نرم؛ انتخابی شیک و مقاوم برای استفادهٔ رسمی و روزمره.",
  },
  {
    slug: "eldorado-gold-cateye",
    name: "عینک طبی Eldorado گربه‌ای مشکی و طلایی",
    brand: "Eldorado",
    category: "optical",
    gender: "women",
    price: 5_900_000,
    size: "52-17-140",
    material: "آلیاژ فلز با روکش طلایی",
    inStock: true,
    isNew: true,
    rating: 4.8,
    look: { shape: "cateye", finish: "metal", frameColor: "#242220", templeColor: "#c8a96a", lens: "clear" },
    photos: [
      "/images/products/eldorado-gold-cateye/stone.webp",
      "/assets/aistudio/13_11zon_ad395bca.webp",
      "/assets/aistudio/14_11zon_ef31d15b.webp",
      "/assets/aistudio/12_11zon_139d1e20.webp",
    ],
    accent: "#c8a96a",
    description:
      "فریم طبی زنانه الدورادو با فرم گربه‌ای ظریف، قاب فلزی مشکی-طلایی شامپاینی و جزئیات مهرهٔ کروی مشکی براق روی لولای دسته؛ سبک، خوش‌فرم و کاملاً سازگار با عدسی‌های طبی فشرده، بلوکنترل و فتوکرومیک.",
  },

  // 4–8: Sunglasses
  {
    slug: "smartini-amber-cateye",
    name: "عینک آفتابی S.MARTINI گربه‌ای استات کهربایی",
    brand: "S.MARTINI",
    category: "sunglasses",
    gender: "women",
    price: 8_600_000,
    oldPrice: 9_800_000,
    size: "54-17-142",
    material: "استات سلولزی ایتالیایی و فلز طلایی",
    inStock: true,
    isNew: true,
    bestSeller: true,
    rating: 4.9,
    look: { shape: "cateye", finish: "crystal", frameColor: "#7a5136", templeColor: "#cfa85b", lens: "brown" },
    photos: [
      "/images/products/smartini-amber-cateye/stone.webp",
      "/assets/aistudio/4_11zon_8591e963.webp",
      "/assets/aistudio/5_11zon_1ad7f980.webp",
      "/assets/aistudio/3__2__11zon_c5001482.webp",
    ],
    accent: "#b98856",
    description:
      "عینک آفتابی زنانه سرجیو مارتینی (طراحی ایتالیا) با بدنهٔ استات نیمه‌شفاف قهوه‌ای-کهربایی، دسته‌های فلزی طلایی ظریف مزین به نگین کریستالی تراش‌خورده روی لولا و عدسی قهوه‌ای گرادیانت با محافظت کامل UV400.",
  },
  {
    slug: "rossi-gold-navigator",
    name: "عینک آفتابی ROSSI فلزی طلایی شامپاینی",
    brand: "ROSSI",
    category: "sunglasses",
    gender: "men",
    price: 9_400_000,
    oldPrice: 10_600_000,
    size: "56-16-145",
    material: "فلز سبک با بافت شیاردار طلایی",
    inStock: true,
    bestSeller: true,
    rating: 4.8,
    look: { shape: "rectangle", finish: "metal", frameColor: "#cfa75a", templeColor: "#cfa75a", lens: "gradient" },
    photos: [
      "/images/products/rossi-gold-navigator/stone.webp",
      "/assets/aistudio/7_11zon_4bb5a9c1.webp",
      "/assets/aistudio/8_11zon_043153c5.webp",
      "/assets/aistudio/6_11zon_5e626d46.webp",
    ],
    accent: "#c9a66b",
    description:
      "عینک آفتابی مستطیلی-نویگیتور روسی با فریم فلزی باریک طلایی، دسته‌های برجسته با بافت هندسی شیاردار و سرپوش مشکی؛ مجهز به عدسی CR39 گرادیانت شامپاینی روشن با فیلتر کامل UV400 و دید شفاف در رانندگی و روزهای آفتابی.",
  },
  {
    slug: "aj-plum-aviator",
    name: "عینک آفتابی AJ خلبانی پل‌دوتایی بنفش کهربایی",
    brand: "Armani Jeans",
    category: "sunglasses",
    gender: "unisex",
    price: 9_900_000,
    size: "56-16-142",
    material: "استات دورنگ صیقلی",
    inStock: true,
    isNew: true,
    rating: 4.8,
    look: { shape: "aviator", finish: "crystal", frameColor: "#5c2a45", templeColor: "#332230", lens: "gradient" },
    photos: [
      "/images/products/aj-plum-aviator/stone.webp",
      "/assets/aistudio/16_11zon_193604f7.webp",
      "/assets/aistudio/17_11zon_68aab5be.webp",
      "/assets/aistudio/15_11zon_2b12eb3c.webp",
    ],
    accent: "#8b5c7a",
    description:
      "عینک آفتابی خلبانی پل‌دوتایی آرمانی جینز (AJ) از استات نیمه‌شفاف دورنگ آلبالویی-کهربایی، دسته‌های بافت‌دار مزین به نشان فلزی AJ و عدسی گرادیانت یاسی-شفاف با محافظت ۱۰۰ درصدی در برابر اشعه‌های UVA و UVB.",
  },
  {
    slug: "rossi-obsidian-blue",
    name: "عینک آفتابی ROSSI استات مشکی عدسی آبی گرادیانت",
    brand: "ROSSI",
    category: "sunglasses",
    gender: "men",
    price: 11_200_000,
    oldPrice: 12_500_000,
    size: "55-19-145",
    material: "استات ضخیم صیقلی و یراق طلایی",
    inStock: true,
    isNew: true,
    bestSeller: true,
    rating: 4.9,
    look: { shape: "rectangle", finish: "glossy", frameColor: "#121316", templeColor: "#121316", lens: "mirror-blue" },
    photos: [
      "/images/products/rossi-obsidian-blue/stone.webp",
      "/assets/aistudio/19_11zon_76ddb73d.webp",
      "/assets/aistudio/20_11zon_3b29dcd3.webp",
      "/assets/aistudio/18_11zon_e2dfa6c9.webp",
    ],
    accent: "#4f7699",
    description:
      "مدل شاخص و جسورانهٔ روسی با خط ابروی تخت (Flat-Top) از استات مشکی براق دست‌تراش، قفل تزئینی طلایی دوشاخه در محل لولا، لوگوی طلایی Rossi روی دسته و عدسی CR39 آبی گرادیانت با پوشش ضدخش و UV400.",
  },
  {
    slug: "smartini-bronze-geometric",
    name: "عینک آفتابی S.MARTINI هندسی برنزی آنتیک",
    brand: "S.MARTINI",
    category: "sunglasses",
    gender: "women",
    price: 8_900_000,
    size: "57-17-143",
    material: "فلز برس‌خورده برنزی آنتیک",
    inStock: true,
    bestSeller: true,
    rating: 4.8,
    look: { shape: "hexagon", finish: "metal", frameColor: "#5e5642", templeColor: "#5e5642", lens: "brown" },
    photos: [
      "/images/products/smartini-bronze-geometric/stone.webp",
      "/assets/aistudio/22_11zon_9c2be857.webp",
      "/assets/aistudio/23_11zon_b0443609.webp",
      "/assets/aistudio/21_11zon_0adbba78.webp",
    ],
    accent: "#8f7e5b",
    description:
      "عینک آفتابی زنانهٔ اورسایز سرجیو مارتینی با قاب فلزی هندسی-شش‌ضلعی در رنگ برنز زیتونی آنتیک، پد بینی راحت، تزئین کهربایی ظریف روی دسته و عدسی قهوه‌ای گرادیانت روشن با محافظت کامل UV400 و دید بدون خستگی.",
  },
];

export type AvailableOffer = Product & { oldPrice: number };

export function isAvailableOffer(product: Product): product is AvailableOffer {
  return product.inStock && product.oldPrice !== undefined && product.oldPrice > product.price;
}

export function getProduct(slug: string) {
  return PRODUCTS.find((p) => p.slug === slug);
}

export const BRANDS = Array.from(new Set(PRODUCTS.map((p) => p.brand)));
