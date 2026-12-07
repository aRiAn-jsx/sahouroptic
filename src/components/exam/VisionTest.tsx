"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw } from "lucide-react";
import Link from "next/link";
import { faNum } from "@/lib/format";

type Dir = 0 | 90 | 180 | 270; // rotation of the E (0 = opening to the right)
const LEVELS = [96, 72, 54, 40, 30, 22, 16, 12, 9];
const ACUITY = ["۱/۱۰", "۲/۱۰", "۳/۱۰", "۴/۱۰", "۵/۱۰", "۶/۱۰", "۷/۱۰", "۸/۱۰", "۱۰/۱۰"];

const randDir = (): Dir => ([0, 90, 180, 270] as Dir[])[Math.floor(Math.random() * 4)];

function TumblingE({ size, dir }: { size: number; dir: Dir }) {
  return (
    <svg width={size} height={size} viewBox="0 0 5 5" style={{ transform: `rotate(${dir}deg)` }} aria-hidden>
      <path d="M0 0H5V1H1V2H5V3H1V4H5V5H0Z" fill="#0b0c12" />
    </svg>
  );
}

export function VisionTest() {
  const reducedMotion = useReducedMotion();
  const [level, setLevel] = useState(0);
  const [dir, setDir] = useState<Dir>(0);
  const [misses, setMisses] = useState(0);
  const [result, setResult] = useState<number | null>(null);
  const [started, setStarted] = useState(false);
  const [flash, setFlash] = useState<"ok" | "no" | null>(null);

  const start = () => {
    setLevel(0);
    setMisses(0);
    setResult(null);
    setDir(randDir());
    setStarted(true);
  };

  const answer = (d: Dir) => {
    const ok = d === dir;
    setFlash(ok ? "ok" : "no");
    setTimeout(() => setFlash(null), 250);
    if (ok) {
      if (level === LEVELS.length - 1) return setResult(level);
      setLevel(level + 1);
      setMisses(0);
    } else if (misses >= 1) {
      return setResult(Math.max(0, level - 1));
    } else setMisses(misses + 1);
    setDir(randDir());
  };

  const buttons: [Dir, React.ReactNode, string][] = [
    [270, <ArrowUp key="u" className="size-6" />, "بالا"],
    [0, <ArrowRight key="r" className="size-6" />, "راست"],
    [90, <ArrowDown key="d" className="size-6" />, "پایین"],
    [180, <ArrowLeft key="l" className="size-6" />, "چپ"],
  ];

  return (
    <div className="grid overflow-hidden rounded-[2.5rem] border border-line lg:grid-cols-[1.1fr_1fr]">
      <div className={`relative grid min-h-[220px] sm:min-h-[335px] place-items-center bg-[#e2ece1] transition-colors ${flash === "ok" ? "bg-[#dff5e8]" : flash === "no" ? "bg-[#f8dfd8]" : ""}`}>
        {!started ? (
          <div className="px-8 text-center text-fg">
            <div className="mx-auto grid size-32 place-items-center rounded-full border border-white bg-white/40 shadow-lg shadow-olive/20">
              <TumblingE size={76} dir={0} />
            </div>
            <p className="mt-6 font-bold">حدود ۳ متر از صفحه فاصله بگیرید و یک چشم را بپوشانید.</p>
          </div>
        ) : result === null ? (
          <AnimatePresence mode="popLayout">
            <motion.div
              key={`${level}-${dir}-${misses}`}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.2 }}
            >
              <TumblingE size={LEVELS[level]} dir={dir} />
            </motion.div>
          </AnimatePresence>
        ) : (
          <div className="px-8 text-center text-fg">
            <p className="text-sm opacity-60">تخمین دید شما</p>
            <p className="mt-2 text-7xl font-black" dir="ltr">{ACUITY[result]}</p>
          </div>
        )}
        {started && result === null && (
          <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-1">
            {LEVELS.map((_, i) => (
              <span key={i} className={`h-1.5 w-6 rounded-full ${i <= level ? "bg-iris" : "bg-iris/20"}`} />
            ))}
          </div>
        )}
      </div>
      <div className="flex flex-col justify-center bg-panel p-8 sm:p-10">
        {!started ? (
          <>
            <h3 className="text-2xl font-black">تست سریع بینایی</h3>
            <p className="mt-4 leading-8 text-mute">
              حرف E در هر مرحله کوچک‌تر می‌شود. جهت باز بودن «دهانه»‌ی آن را انتخاب کنید. این تست فقط برای آگاهی است و
              جایگزین معاینه‌ی تخصصی نیست.
            </p>
            <button onClick={start} className="mt-8 self-start rounded-full bg-fg px-7 py-3.5 font-black text-canvas">
              شروع تست
            </button>
          </>
        ) : result === null ? (
          <>
            <p className="mb-6 text-sm text-mute">
              مرحله‌ی {faNum(level + 1)} از {faNum(LEVELS.length)} — دهانه‌ی E به کدام سمت است؟
            </p>
            <div className="mx-auto grid w-full max-w-56 grid-cols-3 gap-2" dir="ltr">
              {buttons.map(([d, icon, label]) => (
                <button
                  key={d}
                  onClick={() => answer(d)}
                  aria-label={label}
                  className={`grid aspect-square place-items-center rounded-2xl border border-line bg-canvas/50 transition hover:border-iris hover:bg-iris/10 ${
                    d === 270 ? "col-start-2" : d === 0 ? "col-start-3 row-start-2" : d === 90 ? "col-start-2 row-start-3" : "col-start-1 row-start-2"
                  }`}
                >
                  {icon}
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <h3 className="text-2xl font-black">
              {result >= 7 ? "دید شما خوب به نظر می‌رسد" : result >= 4 ? "بهتر است معاینه شوید" : "معاینه را به تعویق نیندازید"}
            </h3>
            <p className="mt-4 leading-8 text-mute">
              نتیجه‌ی این تست به نور، فاصله و اندازه‌ی صفحه بستگی دارد. برای تعیین نمره‌ی دقیق، یک معاینه‌ی کامل در گالری
              ساهور رزرو کنید.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/booking" className="prism-bg rounded-full px-6 py-3.5 font-black text-canvas">رزرو معاینه</Link>
              <button onClick={start} className="flex items-center gap-2 rounded-full border border-line px-6 py-3.5 font-bold">
                <RotateCcw className="size-4" /> تکرار تست
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
