import type { GlassesConfig } from "@/lib/options";

export const ATELIER_CONFIG: GlassesConfig = {
  shape: "panto", finish: "glossy", frameColor: "#182420", templeColor: "#182420", lens: "green",
};

export const PARTS = [
  { id: "frame", en: "THE FRAME", name: "فریم اصلی", title: "جسارت، در یک خط پیوسته.", description: "یک فرم یکپارچه با لبه‌های پرداخت‌شده؛ تلاقی هندسهٔ دقیق و انحنایی که با چهره همراه می‌شود.", detail: "فرم پنتو · پرداخت صیقلی", progress: .32 },
  { id: "lenses", en: "THE LENSES", name: "لنزهای پلاریزه", title: "نور را ببین. نه بازتابش را.", description: "در این مطالعهٔ طراحی، عدسی‌های پلاریزه برای کنترل بازتاب‌های مزاحم و تجربهٔ دیدی آرام‌تر در نظر گرفته شده‌اند.", detail: "رنگ سبز عمیق · طراحی دوعدسی", progress: .42 },
  { id: "hinges", en: "THE HINGES", name: "لولاهای تیتانیومی", title: "ظرافتی که همه‌چیز را وصل می‌کند.", description: "اتصال کوچک، نقشی بزرگ. لولاهای تیتانیومیِ این کانسپت، نقطهٔ تعادل میان فریم و دسته‌ها هستند.", detail: "اتصال دقیق · جزئیات متالیک", progress: .52 },
  { id: "temples", en: "THE TEMPLES", name: "دسته‌ها", title: "تعادل، تا آخرین انحنا.", description: "خطی که از کنار صورت عبور می‌کند و با یک انحنای نرم پایان می‌گیرد؛ طراحی‌شده برای یک نشستن طبیعی.", detail: "پروفیل باریک · انتهای منحنی", progress: .62 },
  { id: "pads", en: "THE NOSE PADS", name: "پدهای بینی", title: "جزئیاتی که حس می‌شوند.", description: "دو تکیه‌گاه ظریف، میان فرم و صورت. در این طراحی، پدهای مجزا امکان تنظیم دقیق‌تر محل قرارگیری را فراهم می‌کنند.", detail: "تکیه‌گاه مستقل · قابل تنظیم", progress: .72 },
] as const;

export function currentPart(progress: number) {
  return progress >= .28 && progress < .79 ? Math.min(4, Math.floor((progress - .28) / .10)) : -1;
}

export const clamp = (value: number) => Math.max(0, Math.min(1, value));
export const smooth = (value: number) => { const t = clamp(value); return t * t * (3 - 2 * t); };
