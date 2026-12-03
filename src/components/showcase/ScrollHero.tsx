"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowDown, ArrowUpLeft } from "lucide-react";
import styles from "./Showcase.module.css";

const scenes = {
  collection: [
    { title: "نگاه تازه", word: "SAHOUR", label: "کالکشن ساهور", detail: "فریم‌هایی برای هر روز و هر زاویهٔ دید.", image: "/images/mint-cutout.webp", alt: "عینک آفتابی مشکی با فریم گرد" },
    { title: "وقتی نور می‌تابد", word: "SUN", label: "عینک آفتابی", detail: "از فریم‌های کلاسیک تا مدل‌های جسورانهٔ آفتابی.", image: "/images/stone-glasses-cutout.webp", alt: "عینک آفتابی مشکی از زاویهٔ سه‌ربع" },
    { title: "استایل، در جزئیات", word: "FRAME", label: "انتخاب فریم", detail: "فرم، رنگ و تناسبی که با چهرهٔ شما هماهنگ است.", image: "/images/home-2/atelier-assembled.webp", alt: "عینک لاک‌پشتی با عدسی سبز" },
  ],
  atelier: [
    { title: "آتلیهٔ نگاه", word: "ATELIER", label: "معاینه و انتخاب فریم", detail: "از بررسی بینایی تا انتخاب عینک، قدم‌به‌قدم با شما هستیم.", image: "/images/stone-hero.webp", alt: "عینک آفتابی روی پایهٔ سنگی" },
    { title: "فریم، از نزدیک", word: "DETAIL", label: "طراحی عینک", detail: "جنس دسته، فرم عدسی و جزئیاتی که روی صورت حس می‌شوند.", image: "/images/stone-frame-parts.webp", alt: "اجزای فریم شامل دسته‌ها، بدنه و عدسی‌ها" },
    { title: "به تناسبِ شما", word: "FOCUS", label: "مشاورهٔ تخصصی", detail: "برای پیدا کردن فرم و عدسی مناسب، وقت مشاوره بگیرید.", image: "/images/mint-hero.webp", alt: "عینک روی پایهٔ سنگ و شیشه در نور سبز" },
  ],
};

export type ShowcaseVariant = keyof typeof scenes;

export function ScrollHero({ variant }: { variant: ShowcaseVariant }) {
  const track = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  const drift = useTransform(scrollYProgress, [0, 0.5, 1], ["3%", "-2%", "-5%"]);
  const artworkScale = useTransform(scrollYProgress, [0, 0.5, 1], [1, 1.06, 1.01]);
  const items = scenes[variant];
  const current = items[active];
  const isAtelier = variant === "atelier";

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    setActive(Math.min(items.length - 1, Math.floor(progress * items.length)));
  });

  function goToScene(index: number) {
    const section = track.current;
    const stage = section?.firstElementChild;
    if (!section || !stage) return;
    const distance = section.offsetHeight - stage.clientHeight;
    const top = window.scrollY + section.getBoundingClientRect().top;
    window.scrollTo({ top: top + distance * (index === 0 ? 0 : (index + 0.35) / items.length), behavior: reducedMotion ? "instant" : "smooth" });
  }

  const ease = [0.22, 1, 0.36, 1] as const;
  return (
    <section ref={track} className={styles.track} aria-label={isAtelier ? "آتلیهٔ نگاه" : "معرفی کالکشن ساهور"}>
      <div className={styles.stage}>
        <div className={styles.heroFrame}>
          <div className={styles.visual}>
            <AnimatePresence initial={false}>
              <motion.div
                key={current.word}
                className={styles.visualLayer}
                data-offset={!isAtelier && active < 2}
                initial={reducedMotion ? false : { opacity: 0, clipPath: isAtelier ? "inset(100% 0 0)" : "inset(0 0 0 100%)" }}
                animate={{ opacity: 1, clipPath: "inset(0)" }}
                exit={{ opacity: 0 }}
                transition={{ duration: reducedMotion ? 0 : 0.68, ease }}
              >
                <span className={styles.word} aria-hidden="true" dir="ltr">{current.word}</span>
                <motion.div className={styles.heroArt} style={reducedMotion ? undefined : { y: drift, scale: artworkScale }}>
                  <Image src={current.image} alt={current.alt} fill sizes="(max-width: 760px) 100vw, 70vw" loading={active === 0 ? undefined : "eager"} preload={active === 0} />
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className={styles.heroContent}>
            <p className={styles.eyebrow}>{isAtelier ? "ساهور اپتیک · آتلیه" : "ساهور اپتیک · مشهد"}</p>
            <h1 className={styles.heroTitle}>
              <AnimatePresence initial={false} mode="popLayout">
                <motion.span
                  key={current.title}
                  initial={reducedMotion ? false : { opacity: 0, y: isAtelier ? 28 : 16, filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -22, filter: "blur(5px)" }}
                  transition={{ duration: reducedMotion ? 0 : 0.42, ease }}
                >
                  {current.title}
                </motion.span>
              </AnimatePresence>
            </h1>
            <div className={styles.heroDescription}>
              <AnimatePresence initial={false} mode="popLayout">
                <motion.p key={current.detail} initial={reducedMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? 0 : 0.36 }}>
                  {current.detail}
                </motion.p>
              </AnimatePresence>
            </div>
            <div className={styles.actions}>
              {isAtelier ? <Link className={styles.primary} href="/booking">رزرو مشاوره <ArrowUpLeft size={18} /></Link> : <a className={styles.primary} href="#product-gallery">گالری عینک <ArrowDown size={18} /></a>}
              <Link className={styles.secondary} href={isAtelier ? "/about" : "/booking"}>{isAtelier ? "معرفی متخصص" : "رزرو مشاوره"}</Link>
            </div>
          </div>

          <div className={styles.sceneBar}>
            <span>{current.label}</span>
            <nav aria-label="صحنه‌های معرفی" className={styles.sceneNav}>
              {items.map((item, index) => (
                <button key={item.title} type="button" aria-label={item.label} aria-pressed={active === index} onClick={() => goToScene(index)}>
                  <span />
                </button>
              ))}
            </nav>
          </div>
        </div>
      </div>
    </section>
  );
}
