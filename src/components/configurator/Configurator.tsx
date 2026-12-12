"use client";

import { useCatalog } from "@/lib/useCatalog";
import { GlassesSVG } from "../GlassesSVG";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Camera,
  CopyPlus,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  FoldVertical,
  Link2,
  Pause,
  Play,
  ShoppingBag,
} from "lucide-react";
import {
  DEFAULT_CONFIG,
  FINISHES,
  FRAME_COLORS,
  LENSES,
  METAL_COLORS,
  encodeConfig as encode,
  type FrameFinish,
  type GlassesConfig,
  type LensId,
} from "@/lib/options";
import { lensOutline, SHAPE_META, SHAPES, type FrameShape } from "@/lib/shapes";
import { faNum, toman } from "@/lib/format";
import { useHydrated, useShop } from "@/lib/store";
import interior from "@/components/ui/interior.module.css";
import optics from "@/components/ui/optical-stage.module.css";
import surface from "@/components/ui/light-reflection.module.css";
import styles from "./configurator.module.css";
import type { ViewAngle } from "../three/ViewerScene";

const ViewerScene = dynamic(() => import("../three/ViewerScene"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full place-items-center">
      <div className="size-14 animate-spin rounded-full border-2 border-fg/10 border-t-iris" />
    </div>
  ),
});

const FACES = [
  { id: "round", fa: "گرد" },
  { id: "oval", fa: "بیضی" },
  { id: "square", fa: "مربعی" },
  { id: "heart", fa: "قلبی" },
  { id: "diamond", fa: "الماسی" },
];

const presets: [string, GlassesConfig][] = [
  [
    "هاوانا",
    {
      shape: "cateye",
      finish: "tortoise",
      frameColor: "#8a5a2a",
      templeColor: "#8a5a2a",
      lens: "brown",
    },
  ],
  [
    "طلایی",
    {
      shape: "aviator",
      finish: "metal",
      frameColor: "#d4af6a",
      templeColor: "#d4af6a",
      lens: "green",
    },
  ],
  [
    "یخی",
    {
      shape: "round",
      finish: "crystal",
      frameColor: "#a2cde5",
      templeColor: "#a2cde5",
      lens: "blue",
    },
  ],
  ["شب", DEFAULT_CONFIG],
];
const STEPS = ["فرم فریم", "جنس و رنگ", "عدسی", "خلاصه"];

function ShapeIcon({ shape }: { shape: FrameShape }) {
  const pts = lensOutline(shape);
  const d = (dx: number, m: boolean) =>
    pts
      .map(
        ([x, y], i) =>
          `${i ? "L" : "M"}${(m ? -(x + dx) : x + dx).toFixed(2)} ${(-y).toFixed(2)}`,
      )
      .join(" ") + "Z";
  return (
    <svg viewBox="-1.55 -0.75 3.1 1.5" className="h-10 w-full">
      <path
        d={d(0.78, false)}
        fill="none"
        stroke="currentColor"
        strokeWidth="0.07"
      />
      <path
        d={d(0.78, true)}
        fill="none"
        stroke="currentColor"
        strokeWidth="0.07"
      />
      <path
        d="M-0.2 -0.12 Q0 -0.24 0.2 -0.12"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.07"
      />
    </svg>
  );
}

export function Configurator({ initial }: { initial?: GlassesConfig | null }) {
  const hydrated = useHydrated();
  const prefersReducedMotion = useReducedMotion();
  const reducedMotion = hydrated && prefersReducedMotion;
  const [config, setConfig] = useState<GlassesConfig>(
    initial ?? DEFAULT_CONFIG,
  );
  const [step, setStep] = useState(0);
  function goToStep(next: number) {
    setStep(next);
    if (window.scrollY > 50) {
      window.scrollTo({
        top: 0,
        behavior: reducedMotion ? "instant" : "smooth",
      });
    }
  }
  const [face, setFace] = useState<string | null>(null);
  const [angle, setAngle] = useState<ViewAngle>("free");
  const [spin, setSpin] = useState<boolean | null>(null);
  const spinning = spin ?? !reducedMotion;
  const [fold, setFold] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const add = useShop((s) => s.add);

  useEffect(() => {
    const url = `${window.location.pathname}?${encode(config)}`;
    window.history.replaceState(null, "", url);
  }, [config]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  const { prices: SHAPE_PRICE } = useCatalog();
  const [light, setLight] = useState(0);
  const [saved, save] = useState<GlassesConfig | null>(null);
  const [zoom, setZoom] = useState(false);
  const cost = (c: GlassesConfig) =>
    SHAPE_PRICE[c.shape] + FINISHES[c.finish].price + LENSES[c.lens].price;
  const price = cost(config);
  const metal = config.finish === "metal";
  const palette = metal ? METAL_COLORS : FRAME_COLORS;
  const set = (patch: Partial<GlassesConfig>) =>
    setConfig((c) => ({ ...c, ...patch }));

  const recommended = useMemo(
    () =>
      face ? SHAPES.filter((s) => SHAPE_META[s].faces.includes(face)) : [],
    [face],
  );

  const setFinish = (f: FrameFinish) => {
    if (f === "metal" && !metal)
      set({
        finish: f,
        frameColor: METAL_COLORS[0].hex,
        templeColor: METAL_COLORS[0].hex,
      });
    else if (f !== "metal" && metal)
      set({
        finish: f,
        frameColor: FRAME_COLORS[0].hex,
        templeColor: FRAME_COLORS[0].hex,
      });
    else if (f === "tortoise")
      set({ finish: f, frameColor: "#8a5a2a", templeColor: "#8a5a2a" });
    else set({ finish: f });
  };

  const name = `عینک سفارشی ${SHAPE_META[config.shape].fa} — ${FINISHES[config.finish].fa}`;
  const colorName =
    [...FRAME_COLORS, ...METAL_COLORS].find((c) => c.hex === config.frameColor)
      ?.fa ?? "سفارشی";

  const addToCart = () => {
    add({
      key: `custom-${encode(config)}`,
      name,
      price,
      config,
      note: `${colorName} · عدسی ${LENSES[config.lens].fa}`,
    });
  };

  const snapshot = () => {
    const canvas = document.querySelector<HTMLCanvasElement>(
      "#config-stage canvas",
    );
    if (!canvas) return setToast("ذخیره تصویر نیاز به نمایش سه‌بعدی دارد");
    const a = document.createElement("a");
    a.download = "sahour-custom-glasses.png";
    a.href = canvas.toDataURL("image/png");
    a.click();
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setToast("لینک طرح شما کپی شد");
    } catch {
      setToast("کپی لینک ممکن نشد");
    }
  };

  return (
    <div className={`${interior.shell} ${styles.layout}`}>
      {/* ---------------- stage ---------------- */}
      <div
        id="config-stage"
        data-light={light}
        className={`${optics.stage} ${styles.viewer}`}
      >
        <div className={styles.scene}>
          <ViewerScene
            zoom={zoom}
            light={light}
            config={config}
            angle={angle}
            spin={spinning && angle === "free"}
            fold={fold ? 1 : 0}
          />
        </div>
        <span
          className={`${surface.reflection} ${surface.entrance}`}
          aria-hidden="true"
        />
        <div className={`${optics.controls} ${styles.angles}`}>
          {(
            [
              ["front", "جلو"],
              ["side", "کنار"],
              ["top", "بالا"],
              ["free", "آزاد"],
            ] as [ViewAngle, string][]
          ).map(([a, l]) => (
            <button
              key={a}
              onClick={() => {
                setAngle(a);
                if (a !== "free") setSpin(false);
              }}
              aria-pressed={angle === a}
              className={`rounded-full px-3.5 py-1.5 text-xs transition ${angle === a ? "bg-fg font-bold text-canvas" : "text-mute hover:text-fg"}`}
            >
              {l}
            </button>
          ))}
        </div>
        <div className={styles.tools}>
          <StageBtn
            label={zoom ? "نمای کامل" : "بزرگ‌نمایی"}
            onClick={() => setZoom(!zoom)}
            active={zoom}
          >
            {zoom ? <ZoomOut size={17} /> : <ZoomIn size={17} />}
          </StageBtn>
          <StageBtn
            label={spinning ? "توقف چرخش" : "چرخش خودکار"}
            onClick={() => {
              setAngle("free");
              setSpin(!spinning);
            }}
          >
            {spinning ? (
              <Pause className="size-4" />
            ) : (
              <Play className="size-4" />
            )}
          </StageBtn>
          <StageBtn
            label={fold ? "باز کردن دسته‌ها" : "تا کردن دسته‌ها"}
            onClick={() => setFold((f) => !f)}
            active={fold}
          >
            <FoldVertical className="size-4" />
          </StageBtn>
          <StageBtn label="ذخیره تصویر" onClick={snapshot}>
            <Camera className="size-4" />
          </StageBtn>
          <StageBtn label="کپی لینک طرح" onClick={share}>
            <Link2 className="size-4" />
          </StageBtn>
        </div>
        <div className={styles.stageTitle}>
          <h1>استودیوی ساهور</h1>
          <strong>
            {SHAPE_META[config.shape].fa} · {FINISHES[config.finish].fa} ·{" "}
            {LENSES[config.lens].fa}
          </strong>
          <p className={optics.hint}>
            <RotateCcw size={14} /> برای چرخاندن بکشید
          </p>
        </div>
        <div className={styles.lights}>
          {["روز", "گرم", "سرد"].map((label, i) => (
            <button
              key={i}
              onClick={() => setLight(i)}
              title={"نور " + label}
              aria-label={"نور " + label}
              aria-pressed={i === light}
            />
          ))}
        </div>
        <div className={styles.livePrice} aria-live="polite">
          <span>قیمت طرح</span>
          <strong>{toman(price)}</strong>
        </div>
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute bottom-20 left-1/2 -translate-x-1/2 rounded-full bg-fg px-4 py-2 text-sm font-bold text-canvas"
            >
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ---------------- panel ---------------- */}
      <aside
        className={`${styles.panel} ${interior.panel} flex min-w-0 flex-col`}
        aria-label="تنظیمات عینک"
      >
        <div className={styles.steps}>
          {STEPS.map((s, i) => (
            <button
              data-complete={i < step}
              key={s}
              onClick={() => goToStep(i)}
              aria-current={step === i ? "step" : undefined}
              className={`relative flex-1 rounded-xl px-1 py-2.5 text-xs transition ${step === i ? "text-fg" : "text-mute hover:text-fg"}`}
            >
              {step === i && (
                <motion.span
                  layoutId={reducedMotion ? undefined : "cfg-step"}
                  className="absolute inset-0 rounded-xl bg-fg/[0.07]"
                />
              )}
              <span className={styles.index}>
                {i < step ? <Check size={15} /> : faNum(i + 1)}
              </span>
              <span className="relative font-bold">{s}</span>
            </button>
          ))}
        </div>

        <div className={styles.panelHeader}>
          <h2>
            {
              [
                "فرم فریم را انتخاب کنید",
                "جنس و رنگ فریم",
                "انتخاب عدسی",
                "مرور طرح شما",
              ][step]
            }
          </h2>
          <div className={styles.compare}>
            <button onClick={() => save(config)}>
              <CopyPlus size={16} />{" "}
              {saved ? "ثبت دوباره" : "ذخیره برای مقایسه"}
            </button>
            {saved && (
              <button
                onClick={() => {
                  save(config);
                  setConfig(saved);
                }}
              >
                تعویض دو طرح
              </button>
            )}
            {saved && <button onClick={() => save(null)}>بستن</button>}
          </div>
        </div>
        {saved && (
          <div className={styles.pair}>
            {[saved, config].map((c, i) => (
              <div key={i}>
                {i ? "طرح فعلی" : "طرح قبلی"}
                <GlassesSVG config={c} className="w-full" />
                {toman(cost(c))}
              </div>
            ))}
          </div>
        )}
        <div className={styles.options}>
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={reducedMotion ? false : { opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, x: 20 }}
              transition={{ duration: reducedMotion ? 0 : 0.25 }}
            >
              {step === 0 && (
                <div className="space-y-6">
                  <div className={styles.shapes}>
                    {SHAPES.map((s) => {
                      const active = config.shape === s;
                      const rec = recommended.includes(s);
                      return (
                        <button
                          key={s}
                          aria-pressed={active}
                          onClick={() => set({ shape: s })}
                          className={`relative rounded-2xl border p-4 text-right transition ${active ? "border-fg bg-fg/[0.06]" : "border-line hover:border-fg/20"}`}
                        >
                          {active && (
                            <Check className={styles.chosen} size={16} />
                          )}
                          {rec && (
                            <span className="absolute left-3 top-3 text-iris">
                              ✦
                            </span>
                          )}
                          <div className={active ? "text-fg" : "text-mute"}>
                            <ShapeIcon shape={s} />
                          </div>
                          <p className="mt-3 font-bold">{SHAPE_META[s].fa}</p>
                          <p className="text-xs text-mute">
                            از {toman(SHAPE_PRICE[s])}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                  <div className={styles.extras}>
                    <div>
                      <p className="mb-3 text-sm font-bold">طرح‌های آماده</p>
                      <div className={styles.presets}>
                        {presets.map(([label, c]) => (
                          <button
                            key={label}
                            onClick={() => setConfig(c)}
                            aria-pressed={encode(config) === encode(c)}
                          >
                            <GlassesSVG config={c} className="w-full" />
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="mb-3 text-sm font-bold">
                        فرم صورت شما{" "}
                        <span className="font-normal text-mute">(اختیاری)</span>
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {FACES.map((f) => (
                          <button
                            key={f.id}
                            aria-pressed={face === f.id}
                            onClick={() => setFace(face === f.id ? null : f.id)}
                            className={`rounded-full border px-3.5 py-1.5 text-xs transition ${face === f.id ? "border-iris bg-iris/15 text-fg" : "border-line text-mute hover:text-fg"}`}
                          >
                            {f.fa}
                          </button>
                        ))}
                      </div>
                      {face && (
                        <p className="mt-3 text-xs text-iris">
                          فرم‌های پیشنهادی برای صورت{" "}
                          {FACES.find((f) => f.id === face)?.fa} با ✦ مشخص
                          شده‌اند.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className={styles.materials}>
                  <div>
                    <p className="mb-3 text-sm font-bold">جنس فریم</p>
                    <div className="space-y-2">
                      {(Object.keys(FINISHES) as FrameFinish[]).map((f) => (
                        <OptionRow
                          key={f}
                          active={config.finish === f}
                          onClick={() => setFinish(f)}
                          title={FINISHES[f].fa}
                          desc={FINISHES[f].desc}
                          price={FINISHES[f].price}
                        />
                      ))}
                    </div>
                  </div>
                  {config.finish !== "tortoise" && (
                    <div>
                      <p className="mb-3 text-sm font-bold">
                        رنگ فریم{" "}
                        <span className="font-normal text-mute">
                          — {colorName}
                        </span>
                      </p>
                      <Swatches
                        list={palette}
                        value={config.frameColor}
                        onChange={(hex) =>
                          set(
                            metal || config.templeColor === config.frameColor
                              ? { frameColor: hex, templeColor: hex }
                              : { frameColor: hex },
                          )
                        }
                      />
                    </div>
                  )}
                  {!metal && config.finish !== "tortoise" && (
                    <div>
                      <p className="mb-3 text-sm font-bold">
                        رنگ دسته‌ها{" "}
                        <span className="font-normal text-mute">
                          — دوتُن کن!
                        </span>
                      </p>
                      <Swatches
                        list={FRAME_COLORS}
                        value={config.templeColor}
                        onChange={(hex) => set({ templeColor: hex })}
                      />
                    </div>
                  )}
                </div>
              )}

              {step === 2 && (
                <div className={styles.lenses}>
                  {[
                    { t: "عدسی طبی", sun: false },
                    { t: "عدسی آفتابی", sun: true },
                  ].map((g) => (
                    <div key={g.t}>
                      <p className="mb-3 text-sm font-bold">{g.t}</p>
                      <div className="space-y-2">
                        {(Object.keys(LENSES) as LensId[])
                          .filter((l) => LENSES[l].sun === g.sun)
                          .map((l) => (
                            <OptionRow
                              key={l}
                              active={config.lens === l}
                              onClick={() => set({ lens: l })}
                              title={LENSES[l].fa}
                              desc={LENSES[l].desc}
                              price={LENSES[l].price}
                              dot={
                                l === "gradient"
                                  ? "linear-gradient(#2d2a33,#2d2a3300)"
                                  : LENSES[l].color
                              }
                            />
                          ))}
                      </div>
                    </div>
                  ))}
                  <p className="rounded-2xl border border-line p-4 text-xs leading-6 text-mute">
                    <Eye className="mb-1 inline size-4 text-sky" /> نمره‌ی چشم
                    را بعد از ثبت سفارش ارسال کنید یا در مطب{" "}
                    <b className="text-fg">رایگان</b> معاینه شوید. همه‌ی عدسی‌ها
                    UV400 هستند.
                  </p>
                </div>
              )}

              {step === 3 && (
                <div className={styles.summary}>
                  <h2 className="text-xl font-black">{name}</h2>
                  <dl className="divide-y divide-line rounded-2xl border border-line text-sm">
                    <SummaryRow
                      k={`فرم ${SHAPE_META[config.shape].fa}`}
                      v={SHAPE_PRICE[config.shape]}
                    />
                    <SummaryRow
                      k={`${FINISHES[config.finish].fa} · ${colorName}`}
                      v={FINISHES[config.finish].price}
                    />
                    <SummaryRow
                      k={`عدسی ${LENSES[config.lens].fa}`}
                      v={LENSES[config.lens].price}
                    />
                    <SummaryRow k="قاب سخت + دستمال میکروفایبر" v={0} />
                    <SummaryRow k="ارسال به سراسر ایران" v={0} />
                  </dl>
                  <ul className="space-y-2 text-sm text-mute">
                    {[
                      "ساخت دست در ۷ تا ۱۰ روز کاری",
                      "تنظیم رایگان فریم روی صورت",
                      "۷ روز ضمانت بازگشت",
                    ].map((t) => (
                      <li key={t} className="flex items-center gap-2">
                        <Check className="size-4 text-mint" /> {t}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* footer */}
        <div className={`${styles.price} border-t border-line p-4`}>
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm text-mute">قیمت نهایی</span>
            <motion.span
              key={price}
              initial={reducedMotion ? false : { y: -8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="text-xl font-black"
            >
              {toman(price)}
            </motion.span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => goToStep(step - 1)}
              disabled={step === 0}
              className="grid size-13 place-items-center rounded-2xl border border-line disabled:opacity-30"
              aria-label="مرحله قبل"
            >
              <ChevronRight className="size-5" />
            </button>
            {step < 3 ? (
              <button
                onClick={() => goToStep(step + 1)}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-fg py-3.5 font-black text-canvas"
              >
                {STEPS[step + 1]}
                <ChevronLeft className="size-5" />
              </button>
            ) : (
              <button
                onClick={addToCart}
                className="prism-bg flex flex-1 items-center justify-center gap-2 rounded-2xl py-3.5 font-black text-canvas"
              >
                <ShoppingBag className="size-5" />
                افزودن به سبد خرید
              </button>
            )}
          </div>
          <p className="mt-3 text-center text-[11px] text-mute">
            مرحله‌ی {faNum(step + 1)} از {faNum(STEPS.length)}
          </p>
        </div>
      </aside>
    </div>
  );
}

function StageBtn({
  children,
  label,
  onClick,
  active,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      aria-pressed={active}
      className={`group relative grid size-10 place-items-center ${optics.control} transition ${active ? "text-iris" : "text-fg"}`}
    >
      {children}
      <span className="pointer-events-none absolute top-full mt-2 left-0 whitespace-nowrap rounded-lg bg-fg px-2 py-1 text-[11px] font-bold text-canvas opacity-0 transition group-hover:opacity-100">
        {label}
      </span>
    </button>
  );
}

function OptionRow({
  active,
  onClick,
  title,
  desc,
  price,
  dot,
}: {
  active: boolean;
  onClick: () => void;
  title: string;
  desc: string;
  price: number;
  dot?: string;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`flex w-full items-center gap-3 rounded-2xl border p-3.5 text-right transition ${active ? "border-fg bg-fg/[0.06]" : "border-line hover:border-fg/20"}`}
    >
      {dot && (
        <span
          className="size-7 shrink-0 rounded-full border border-fg/20"
          style={{ background: dot }}
        />
      )}
      <span className="flex-1">
        <span className="block text-sm font-bold">{title}</span>
        <span className="block text-xs text-mute">{desc}</span>
      </span>
      <span className="text-xs text-mute">
        {price ? `+${toman(price)}` : "پایه"}
      </span>
      <span
        className={`grid size-5 place-items-center rounded-full border ${active ? "border-fg bg-fg text-canvas" : "border-line"}`}
      >
        {active && <Check className="size-3" />}
      </span>
    </button>
  );
}

function Swatches({
  list,
  value,
  onChange,
}: {
  list: { id: string; fa: string; hex: string }[];
  value: string;
  onChange: (hex: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2.5">
      {list.map((c) => (
        <button
          key={c.id}
          onClick={() => onChange(c.hex)}
          aria-pressed={value === c.hex}
          title={c.fa}
          aria-label={c.fa}
          className={`size-10 rounded-full border-2 transition hover:scale-110 ${value === c.hex ? "border-fg ring-4 ring-fg/10" : "border-transparent"}`}
          style={{
            background: `radial-gradient(circle at 35% 30%, #ffffff55, transparent 45%), ${c.hex}`,
          }}
        />
      ))}
    </div>
  );
}

function SummaryRow({ k, v }: { k: string; v: number }) {
  return (
    <div className="flex justify-between p-3.5">
      <dt className="text-mute">{k}</dt>
      <dd>{v ? toman(v) : <span className="text-mint">رایگان</span>}</dd>
    </div>
  );
}
