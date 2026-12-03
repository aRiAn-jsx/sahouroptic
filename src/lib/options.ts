import { SHAPES, type FrameShape } from "./shapes";

export type FrameFinish = "glossy" | "matte" | "metal" | "tortoise" | "crystal";

export type LensId =
  | "clear"
  | "blue"
  | "smoke"
  | "brown"
  | "green"
  | "gradient"
  | "mirror-blue"
  | "mirror-gold"
  | "rose";

export interface GlassesConfig {
  shape: FrameShape;
  finish: FrameFinish;
  frameColor: string;
  templeColor: string;
  lens: LensId;
}

export const FINISHES: Record<FrameFinish, { fa: string; desc: string; price: number }> = {
  glossy: { fa: "استات براق", desc: "استات ایتالیایی با پولیش دستی", price: 0 },
  matte: { fa: "استات مات", desc: "سطح مخملی، بدون جای انگشت", price: 250_000 },
  metal: { fa: "فلزی / تیتانیوم", desc: "سبک، ضدحساسیت، باریک", price: 1_200_000 },
  tortoise: { fa: "طرح لاک‌پشتی", desc: "الگوی کلاسیک هاوانا", price: 450_000 },
  crystal: { fa: "کریستالی شفاف", desc: "استات شفاف با عمق رنگی", price: 350_000 },
};

export const FRAME_COLORS: { id: string; fa: string; hex: string }[] = [
  { id: "black", fa: "مشکی شب", hex: "#111114" },
  { id: "ivory", fa: "عاجی", hex: "#efe6d6" },
  { id: "navy", fa: "سرمه‌ای", hex: "#1d2a4d" },
  { id: "jade", fa: "یشمی", hex: "#2f7d6b" },
  { id: "wine", fa: "زرشکی", hex: "#6e1b2c" },
  { id: "honey", fa: "عسلی", hex: "#c98a3a" },
  { id: "lilac", fa: "یاسی", hex: "#a690d6" },
  { id: "coral", fa: "مرجانی", hex: "#e2735f" },
];

export const METAL_COLORS: { id: string; fa: string; hex: string }[] = [
  { id: "gold", fa: "طلایی", hex: "#d4af6a" },
  { id: "silver", fa: "نقره‌ای", hex: "#c9ccd2" },
  { id: "rose", fa: "رزگلد", hex: "#d79a86" },
  { id: "gun", fa: "دودی فلزی", hex: "#4a4d55" },
];

export const LENSES: Record<
  LensId,
  { fa: string; desc: string; color: string; price: number; sun: boolean }
> = {
  clear: { fa: "شفاف طبی", desc: "عدسی تک‌دید با آنتی‌رفلکس", color: "#ffffff", price: 0, sun: false },
  blue: { fa: "بلوکنترل", desc: "فیلتر نور آبی نمایشگر", color: "#bcd6ff", price: 900_000, sun: false },
  smoke: { fa: "دودی", desc: "UV400 — کاهش ۸۵٪ نور", color: "#2a2b30", price: 700_000, sun: true },
  brown: { fa: "قهوه‌ای", desc: "افزایش کنتراست در رانندگی", color: "#5a3a22", price: 700_000, sun: true },
  green: { fa: "سبز G15", desc: "رنگ‌نمایی طبیعی", color: "#2c4a34", price: 750_000, sun: true },
  gradient: { fa: "سایه‌روشن", desc: "تیره در بالا، روشن در پایین", color: "#2d2a33", price: 850_000, sun: true },
  rose: { fa: "صورتی ملایم", desc: "تینت فشن ۲۰٪", color: "#e7a3b5", price: 650_000, sun: true },
  "mirror-blue": { fa: "آینه‌ای آبی", desc: "پلاریزه با پوشش آینه‌ای", color: "#3b7bff", price: 1_400_000, sun: true },
  "mirror-gold": { fa: "آینه‌ای طلایی", desc: "پلاریزه با پوشش آینه‌ای", color: "#e0a83a", price: 1_400_000, sun: true },
};

export const SHAPE_PRICE: Record<FrameShape, number> = {
  round: 4_900_000,
  rectangle: 4_600_000,
  cateye: 5_400_000,
  aviator: 5_900_000,
  hexagon: 5_200_000,
  panto: 4_800_000,
};

export function configPrice(c: GlassesConfig) {
  return SHAPE_PRICE[c.shape] + FINISHES[c.finish].price + LENSES[c.lens].price;
}

export const DEFAULT_CONFIG: GlassesConfig = {
  shape: "panto",
  finish: "glossy",
  frameColor: "#111114",
  templeColor: "#111114",
  lens: "gradient",
};

export function encodeConfig(c: GlassesConfig) {
  return new URLSearchParams({
    s: c.shape,
    f: c.finish,
    c: c.frameColor.slice(1),
    t: c.templeColor.slice(1),
    l: c.lens,
  }).toString();
}

export function decodeConfig(p: Record<string, string | string[] | undefined>): GlassesConfig | null {
  const get = (k: string) => (typeof p[k] === "string" ? (p[k] as string) : null);
  const s = get("s") as FrameShape | null;
  const f = get("f") as FrameFinish | null;
  const l = get("l") as LensId | null;
  if (!s || !SHAPES.includes(s) || !f || !(f in FINISHES) || !l || !(l in LENSES)) return null;
  const hex = (v: string | null) => (v && /^[0-9a-f]{6}$/i.test(v) ? `#${v}` : DEFAULT_CONFIG.frameColor);
  return { shape: s, finish: f, lens: l, frameColor: hex(get("c")), templeColor: hex(get("t")) };
}
