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
  // 1–9: Optical Eyeglasses
  {
    slug: "lindberg-air-titanium-morten",
    name: "عینک طبی Lindberg ایر تیتانیوم Morten",
    brand: "Lindberg",
    category: "optical",
    gender: "unisex",
    price: 22_400_000,
    oldPrice: 24_500_000,
    size: "48-20-145",
    material: "تیتانیوم پزشکی",
    inStock: true,
    isNew: true,
    bestSeller: true,
    rating: 4.9,
    look: { shape: "round", finish: "metal", frameColor: "#c9ccd2", templeColor: "#c9ccd2", lens: "clear" },
    accent: "#7aa7ff",
    description:
      "فریم مینیمال دانمارکی لیندبرگ از سیم تیتانیوم پزشکی بدون پیچ و جوش؛ فوق‌العاده سبک، ضدحساسیت و ساخته‌شده برای راحتی تمام‌روز.",
  },
  {
    slug: "rayban-clubmaster-rx5154",
    name: "عینک طبی Ray-Ban کلاب‌مستر RX5154",
    brand: "Ray-Ban",
    category: "optical",
    gender: "unisex",
    price: 11_400_000,
    oldPrice: 12_800_000,
    size: "49-21-140",
    material: "استات و فلز",
    inStock: true,
    bestSeller: true,
    rating: 4.9,
    look: { shape: "rectangle", finish: "glossy", frameColor: "#141416", templeColor: "#141416", lens: "clear" },
    accent: "#8a9a8f",
    description:
      "فریم نمادین کلاب‌مستر ری‌بن با ابروی استات مشکی و حاشیهٔ فلزی مقاوم؛ ترکیبی اصیل و کلاسیک برای استایل رسمی و روزمره.",
  },
  {
    slug: "oliver-peoples-omalley-ov5183",
    name: "عینک طبی Oliver Peoples اومالی OV5183",
    brand: "Oliver Peoples",
    category: "optical",
    gender: "unisex",
    price: 18_900_000,
    size: "48-20-145",
    material: "استات دست‌ساز ژاپنی",
    inStock: true,
    isNew: true,
    rating: 4.8,
    look: { shape: "panto", finish: "glossy", frameColor: "#e8dfd0", templeColor: "#e8dfd0", lens: "clear" },
    accent: "#c9b48a",
    description:
      "فریم پنتوی اصیل الیور پیپلز از استات سلولزی دست‌ساز با جزئیات فلزی ظریف در دسته؛ انتخابی ماندگار و خوش‌فرم.",
  },
  {
    slug: "moscot-lemtosh-optical",
    name: "عینک طبی Moscot لمتوش کلاسیک",
    brand: "Moscot",
    category: "optical",
    gender: "unisex",
    price: 16_500_000,
    oldPrice: 18_200_000,
    size: "46-24-145",
    material: "استات ایتالیایی",
    inStock: true,
    bestSeller: true,
    rating: 4.9,
    look: { shape: "round", finish: "tortoise", frameColor: "#6d4222", templeColor: "#6d4222", lens: "clear" },
    accent: "#b8864b",
    description:
      "مدل افسانه‌ای لمتوش ماسکوت با پرچ‌های الماسی و پل کلیدی؛ ساخته از استات ایتالیایی ضخیم با شخصیت هنری و کلاسیک.",
  },
  {
    slug: "tom-ford-tf5401-optical",
    name: "عینک طبی Tom Ford مدل TF5401",
    brand: "Tom Ford",
    category: "optical",
    gender: "men",
    price: 19_800_000,
    size: "50-20-145",
    material: "استات صیقلی ایتالیایی",
    inStock: true,
    bestSeller: true,
    rating: 4.8,
    look: { shape: "hexagon", finish: "glossy", frameColor: "#111114", templeColor: "#111114", lens: "clear" },
    accent: "#9b8cff",
    description:
      "فریم لوکس تام فورد با نشان فلزی طلایی T روی لولا؛ استات براق و خوش‌تراش با ایستایی دقیق روی صورت.",
  },
  {
    slug: "persol-po3007v-meflecto",
    name: "عینک طبی Persol مفلکتو PO3007V",
    brand: "Persol",
    category: "optical",
    gender: "men",
    price: 14_600_000,
    size: "50-19-145",
    material: "استات مازوچلی",
    inStock: true,
    rating: 4.7,
    look: { shape: "panto", finish: "tortoise", frameColor: "#5c3921", templeColor: "#5c3921", lens: "clear" },
    accent: "#c98a3a",
    description:
      "فریم دست‌ساز ایتالیایی پرسول مجهز به سیستم انعطاف‌پذیر Meflecto و لولای فلزی پیکان؛ بدون فشار روی شقیقه در استفادهٔ طولانی.",
  },
  {
    slug: "silhouette-tma-5515",
    name: "عینک طبی بدون فریم Silhouette TMA",
    brand: "Silhouette",
    category: "optical",
    gender: "unisex",
    price: 17_900_000,
    size: "52-17-140",
    material: "تیتانیوم و SPX+",
    inStock: true,
    rating: 4.9,
    look: { shape: "rectangle", finish: "metal", frameColor: "#b8bec4", templeColor: "#b8bec4", lens: "clear" },
    accent: "#7be0b5",
    description:
      "عینک بدون فریم اتریشی Titan Minimal Art بدون پیچ و لولا؛ سبک‌ترین تجربهٔ دید بدون محدودیت، مورد تایید فضانوردان.",
  },
  {
    slug: "cartier-ct0092o-rimless",
    name: "عینک طبی Cartier مدل CT0092O",
    brand: "Cartier",
    category: "optical",
    gender: "men",
    price: 24_500_000,
    size: "53-19-140",
    material: "فلز روکش طلا",
    inStock: true,
    isNew: true,
    rating: 4.9,
    look: { shape: "hexagon", finish: "metal", frameColor: "#d4af6a", templeColor: "#d4af6a", lens: "clear" },
    accent: "#d4af6a",
    description:
      "فریم اصیل C de Cartier با دسته‌های فلزی روکش طلا و نشان حکاکی‌شدهٔ کارتیه؛ ظرافت جواهرگونه و تعادل مثال‌زدنی.",
  },
  {
    slug: "celine-triomphe-cl50104i",
    name: "عینک طبی Celine تریومف گربه‌ای",
    brand: "Celine",
    category: "optical",
    gender: "women",
    price: 16_200_000,
    size: "52-18-140",
    material: "استات ایتالیایی",
    inStock: false,
    rating: 4.7,
    look: { shape: "cateye", finish: "glossy", frameColor: "#d79a86", templeColor: "#d79a86", lens: "clear" },
    accent: "#ff8fb1",
    description:
      "فریم زنانهٔ گربه‌ای سلین با نشان طلایی Triomphe روی دسته؛ خطوط نرم و ظریف، هماهنگ با فرم صورت‌های بیضی و گرد.",
  },

  // 10–18: Sunglasses
  {
    slug: "rayban-aviator-rb3025",
    name: "عینک آفتابی Ray-Ban اویاتور کلاسیک RB3025",
    brand: "Ray-Ban",
    category: "sunglasses",
    gender: "unisex",
    price: 10_900_000,
    oldPrice: 12_400_000,
    size: "58-14-135",
    material: "فلز سبک",
    inStock: true,
    bestSeller: true,
    rating: 4.9,
    look: { shape: "aviator", finish: "metal", frameColor: "#d4af6a", templeColor: "#d4af6a", lens: "mirror-blue" },
    accent: "#f2a65a",
    description:
      "نماد جاودانهٔ خلبانی ری‌بن در سایز استاندارد ۵۸ میلی‌متر با عدسی شیشه‌ای ضدخش UV400 و پل دوتایی فلزی طلایی.",
  },
  {
    slug: "rayban-wayfarer-rb2140",
    name: "عینک آفتابی Ray-Ban ویفرر اورجینال RB2140",
    brand: "Ray-Ban",
    category: "sunglasses",
    gender: "unisex",
    price: 10_400_000,
    size: "50-22-150",
    material: "استات",
    inStock: true,
    bestSeller: true,
    rating: 4.8,
    look: { shape: "rectangle", finish: "glossy", frameColor: "#111114", templeColor: "#111114", lens: "green" },
    accent: "#6eb08c",
    description:
      "اوریجینال ویفرر ری‌بن با زاویهٔ کلاسیک فریم و عدسی سبز کریستالی G-15 برای نمایش طبیعی رنگ‌ها در آفتاب شدید.",
  },
  {
    slug: "oakley-holbrook-oo9102",
    name: "عینک آفتابی Oakley هولبروک پلاریزه OO9102",
    brand: "Oakley",
    category: "sunglasses",
    gender: "men",
    price: 11_800_000,
    oldPrice: 13_100_000,
    size: "57-18-137",
    material: "O-Matter سبک",
    inStock: true,
    bestSeller: true,
    rating: 4.8,
    look: { shape: "rectangle", finish: "matte", frameColor: "#1b1d24", templeColor: "#1b1d24", lens: "smoke" },
    accent: "#7aa7ff",
    description:
      "عینک آفتابی ورزشی-روزمرهٔ اوکلی با بدنهٔ مقاوم O-Matter و عدسی پلاریزهٔ Prizm برای افزایش وضوح و حذف بازتاب نور.",
  },
  {
    slug: "persol-po0649-havana",
    name: "عینک آفتابی Persol کلاسیک PO0649 هاوانا",
    brand: "Persol",
    category: "sunglasses",
    gender: "unisex",
    price: 15_700_000,
    size: "54-20-140",
    material: "استات ایتالیایی",
    inStock: true,
    rating: 4.8,
    look: { shape: "rectangle", finish: "matte", frameColor: "#4a2f20", templeColor: "#4a2f20", lens: "brown" },
    accent: "#c98a3a",
    description:
      "طراحی اصیل ۱۹۵۷ پرسول با پل کلیدی، دستهٔ انعطاف‌پذیر Meflecto و عدسی کریستالی قهوه‌ای با کنتراست بالا برای رانندگی.",
  },
  {
    slug: "prada-symbole-spr17w",
    name: "عینک آفتابی Prada سیمبل هندسی SPR17W",
    brand: "Prada",
    category: "sunglasses",
    gender: "women",
    price: 19_200_000,
    size: "54-18-140",
    material: "استات ضخیم",
    inStock: true,
    isNew: true,
    bestSeller: true,
    rating: 4.9,
    look: { shape: "hexagon", finish: "glossy", frameColor: "#111114", templeColor: "#111114", lens: "gradient" },
    accent: "#e2735f",
    description:
      "مدل پرطرفدار پرادا سیمبل با پروفایل هندسی جسورانه و لوگوی مثلثی برجسته روی دسته؛ استات مشکی براق با محافظت کامل UV.",
  },
  {
    slug: "maui-jim-one-way-polarized",
    name: "عینک آفتابی Maui Jim پلاریزه One Way",
    brand: "Maui Jim",
    category: "sunglasses",
    gender: "men",
    price: 14_900_000,
    size: "56-17-145",
    material: "نایلون تزریقی",
    inStock: true,
    rating: 4.8,
    look: { shape: "rectangle", finish: "matte", frameColor: "#2c312e", templeColor: "#2c312e", lens: "green" },
    accent: "#5e9e79",
    description:
      "مجهز به عدسی ثبت‌شدهٔ PolarizedPlus2 مائویی جیم؛ حذف ۹۹.۹٪ بازتاب خیره‌کننده و تقویت درخشش طبیعی رنگ‌ها در فضای باز.",
  },
  {
    slug: "carrera-grand-prix-2",
    name: "عینک آفتابی Carrera گرندپریکس ۲",
    brand: "Carrera",
    category: "sunglasses",
    gender: "men",
    price: 9_600_000,
    oldPrice: 10_900_000,
    size: "64-09-130",
    material: "Optyl سبک",
    inStock: true,
    rating: 4.6,
    look: { shape: "aviator", finish: "glossy", frameColor: "#19191c", templeColor: "#a82424", lens: "gradient" },
    accent: "#d96b52",
    description:
      "فریم آفتابی مسابقه‌ای کاررا با پل ابروی برجسته و طراحی رترو؛ ساخته از متریال فوق‌سبک Optyl با پوشش کامل چشم.",
  },
  {
    slug: "saint-laurent-sl276-mica",
    name: "عینک آفتابی Saint Laurent میکا SL276",
    brand: "Saint Laurent",
    category: "sunglasses",
    gender: "women",
    price: 17_400_000,
    size: "53-16-145",
    material: "استات ایتالیایی",
    inStock: true,
    isNew: true,
    rating: 4.8,
    look: { shape: "cateye", finish: "crystal", frameColor: "#263876", templeColor: "#263876", lens: "smoke" },
    accent: "#7aa7ff",
    description:
      "عینک گربه‌ای مدرن سن لوران با خطوط تیز و شیک؛ ساخت ایتالیا با عدسی نایلونی دودی و محافظت ۱۰۰ درصدی برابر اشعهٔ فرابنفش.",
  },
  {
    slug: "gucci-gg0010s-square",
    name: "عینک آفتابی Gucci مربعی GG0010S",
    brand: "Gucci",
    category: "sunglasses",
    gender: "men",
    price: 18_500_000,
    size: "58-16-145",
    material: "استات و فلز",
    inStock: true,
    rating: 4.7,
    look: { shape: "rectangle", finish: "glossy", frameColor: "#18181b", templeColor: "#18181b", lens: "smoke" },
    accent: "#b8a26a",
    description:
      "فریم مربعی مردانهٔ گوچی با نوار کلاسیک سبز و قرمز روی دسته‌ها؛ سبک، خوش‌نشین و هماهنگ با تیپ روزمره و رسمی.",
  },

  // 19–20: Night Driving Eyewear
  {
    slug: "zeiss-drivesafe-night-rect",
    name: "عینک شب ZEISS DriveSafe آنتی‌گلیر",
    brand: "ZEISS",
    category: "night",
    gender: "unisex",
    price: 13_800_000,
    oldPrice: 15_200_000,
    size: "53-17-145",
    material: "تیتانیوم",
    inStock: true,
    isNew: true,
    rating: 4.9,
    look: { shape: "rectangle", finish: "metal", frameColor: "#3a3f46", templeColor: "#3a3f46", lens: "clear" },
    accent: "#7b9ab8",
    description:
      "مجهز به عدسی تخصصی ZEISS DriveSafe با پوشش DuraVision؛ کاهش خیرگی چراغ‌های LED و زنون خودروها و بهبود دید در شب و باران.",
  },
  {
    slug: "hoya-enroute-night-panto",
    name: "عینک رانندگی در شب HOYA EnRoute پنتو",
    brand: "HOYA",
    category: "night",
    gender: "unisex",
    price: 11_900_000,
    size: "51-19-142",
    material: "استات سبک",
    inStock: true,
    rating: 4.7,
    look: { shape: "panto", finish: "matte", frameColor: "#2a2d34", templeColor: "#2a2d34", lens: "clear" },
    accent: "#8896a6",
    description:
      "طراحی‌شده با فیلتر ویژهٔ Glare Filter هویا برای کاهش بازتاب‌های آزاردهندهٔ جاده و افزایش کنتراست در شرایط کم‌نور و غروب.",
  },

  // 21–23: Blue-Control Eyewear
  {
    slug: "gunnar-intercept-blue",
    name: "عینک بلوکنترل GUNNAR اینترسپت",
    brand: "GUNNAR",
    category: "blue-control",
    gender: "unisex",
    price: 4_950_000,
    oldPrice: 5_600_000,
    size: "58-17-135",
    material: "پلیمر مهندسی",
    inStock: true,
    bestSeller: true,
    rating: 4.8,
    look: { shape: "rectangle", finish: "matte", frameColor: "#14151a", templeColor: "#14151a", lens: "blue" },
    accent: "#7aa7ff",
    description:
      "فریم تخصصی کامپیوتر و گیمینگ گانار با فیلتر پیشرفتهٔ نور آبی نمایشگرها؛ کاهش خشکی و خستگی چشم در کار طولانی با مانیتور.",
  },
  {
    slug: "izipizi-screen-d-tortoise",
    name: "عینک بلوکنترل IZIPIZI اسکرین مدل D",
    brand: "IZIPIZI",
    category: "blue-control",
    gender: "unisex",
    price: 3_850_000,
    size: "47-20-143",
    material: "پلی‌کربنات مات",
    inStock: true,
    isNew: true,
    rating: 4.7,
    look: { shape: "round", finish: "tortoise", frameColor: "#7a4a1e", templeColor: "#7a4a1e", lens: "blue" },
    accent: "#a992d6",
    description:
      "فریم گرد فرانسوی ایزی‌پیزی با بافت نرم لاستیکی و لولای فنری؛ فیلترکنندهٔ ۴۰٪ نور آبی مضر لپ‌تاپ، موبایل و تبلت.",
  },
  {
    slug: "dior-pacific-r1i-blue",
    name: "عینک بلوکنترل Dior Pacific R1I",
    brand: "Dior",
    category: "blue-control",
    gender: "women",
    price: 16_900_000,
    size: "52-18-140",
    material: "استات ایتالیایی",
    inStock: true,
    rating: 4.8,
    look: { shape: "panto", finish: "glossy", frameColor: "#243154", templeColor: "#243154", lens: "blue" },
    accent: "#9b8cff",
    description:
      "مدل زنانهٔ DiorPacific با عدسی محافظ نور آبی و تزئین ستاره‌ای ظریف روی دسته؛ لوکس، راحت و آمادهٔ استفادهٔ روزمره.",
  },

  // 24–26: Kids Eyewear
  {
    slug: "nanovista-crew-kids",
    name: "عینک طبی کودک NanoVista Crew نشکن",
    brand: "NanoVista",
    category: "kids",
    gender: "kids",
    price: 5_900_000,
    oldPrice: 6_600_000,
    size: "46-16-130",
    material: "Siliflex انعطاف‌پذیر",
    inStock: true,
    bestSeller: true,
    rating: 4.9,
    look: { shape: "round", finish: "glossy", frameColor: "#8b72c9", templeColor: "#8b72c9", lens: "clear" },
    accent: "#9b8cff",
    description:
      "فریم فوق‌انعطاف‌پذیر و نشکن نانوویستا ساخت اسپانیا با بند ورزشی قابل تعویض؛ ایمن، سبک و ایده‌آل برای بازی و مدرسه.",
  },
  {
    slug: "rayban-junior-ry1536",
    name: "عینک طبی نوجوان Ray-Ban Junior RY1536",
    brand: "Ray-Ban",
    category: "kids",
    gender: "kids",
    price: 6_400_000,
    size: "47-16-130",
    material: "استات سبک",
    inStock: true,
    isNew: true,
    rating: 4.8,
    look: { shape: "rectangle", finish: "glossy", frameColor: "#2b63d9", templeColor: "#2b63d9", lens: "clear" },
    accent: "#7aa7ff",
    description:
      "طراحی کلاسیک ری‌بن در ابعاد مخصوص کودکان و نوجوانان؛ فریم سبک با دوام بالا و ایستایی ایمن برای استفادهٔ روزانه.",
  },
  {
    slug: "izipizi-kids-sun-navy",
    name: "عینک آفتابی کودک IZIPIZI پلاریزه",
    brand: "IZIPIZI",
    category: "kids",
    gender: "kids",
    price: 3_200_000,
    size: "42-15-125",
    material: "لاستیک نرم BPA-Free",
    inStock: true,
    rating: 4.8,
    look: { shape: "panto", finish: "matte", frameColor: "#23395d", templeColor: "#23395d", lens: "smoke" },
    accent: "#6eb08c",
    description:
      "عینک آفتابی پلاریزهٔ UV400 مخصوص کودکان با بدنهٔ نرم بدون BPA و بند سیلیکونی؛ محافظت کامل از چشم حساس کودک در آفتاب.",
  },

  // 27–28: Eye-Safe Skincare Sunscreens
  {
    slug: "laroche-posay-anthelios-uvmune400",
    name: "ضد آفتاب La Roche-Posay آنتلیوس UVMune 400 SPF50+",
    brand: "La Roche-Posay",
    category: "skincare",
    gender: "unisex",
    price: 1_450_000,
    oldPrice: 1_680_000,
    size: "۵۰ میلی‌لیتر",
    material: "فلوئید بی‌رنگ",
    inStock: true,
    bestSeller: true,
    rating: 4.9,
    icon: "bottle",
    skinTypes: ["sensitive", "combination", "normal"],
    spf: 50,
    accent: "#e2c9a6",
    description:
      "فلوئید ضد آفتاب با فیلتر انحصاری Mexoryl 400؛ بدون سوزش چشم، تست‌شده زیر نظر چشم‌پزشکان، مناسب پوست حساس و مصرف‌کنندگان لنز.",
  },
  {
    slug: "isdin-fusion-water-magic-spf50",
    name: "ضد آفتاب ISDIN فیوژن واتر مجیک SPF50",
    brand: "ISDIN",
    category: "skincare",
    gender: "unisex",
    price: 1_620_000,
    size: "۵۰ میلی‌لیتر",
    material: "فلوئید بر پایه آب",
    inStock: true,
    isNew: true,
    rating: 4.9,
    icon: "bottle",
    skinTypes: ["oily", "combination", "sensitive", "dry"],
    spf: 50,
    accent: "#cfd8b8",
    description:
      "ضد آفتاب فوق‌سبک ایزدین با فناوری Safe-Eye (بدون ایجاد سوزش چشم) و هیالورونیک اسید؛ جذب فوری بدون چربی و سفیدک.",
  },

  // 29–30: Optical Care Accessories
  {
    slug: "zeiss-lens-cleaning-kit",
    name: "کیت اسپری و دستمال تمیزکننده عدسی ZEISS",
    brand: "ZEISS",
    category: "accessories",
    gender: "unisex",
    price: 490_000,
    size: "۶۰ میلی‌لیتر",
    material: "فرمول بدون الکل و آمونیاک",
    inStock: true,
    bestSeller: true,
    rating: 4.8,
    icon: "spray",
    accent: "#7aa7ff",
    description:
      "اسپری تخصصی تمیزکنندهٔ عدسی زایس همراه با دستمال میکروفایبر؛ پاک‌کنندگی سریع بدون رد لک، کاملاً ایمن برای پوشش آنتی‌رفلکس و بلوکنترل.",
  },
  {
    slug: "rayban-leather-hard-case",
    name: "قاب چرمی اورجینال Ray-Ban با دستمال میکروفایبر",
    brand: "Ray-Ban",
    category: "accessories",
    gender: "unisex",
    price: 850_000,
    size: "استاندارد",
    material: "چرم و آستر مخمل",
    inStock: true,
    rating: 4.7,
    icon: "case",
    accent: "#c9b48a",
    description:
      "قاب محافظ نیمه‌سخت چرمی ری‌بن با دکمهٔ فلزی و آستر نرم داخلی برای نگهداری ایمن از عینک طبی و آفتابی در برابر خط و خش.",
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
