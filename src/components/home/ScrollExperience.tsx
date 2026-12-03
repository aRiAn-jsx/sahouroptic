"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { Check, ChevronDown, Eye, Focus, Glasses, Sun } from "lucide-react";
import { encodeConfig, type GlassesConfig } from "@/lib/options";
import { FRAME_PARTS, FrameAnatomy } from "./FrameAnatomy";
import { FrameLeader } from "./FrameLeader";
import { STONE_PHOTO, StoneFrame } from "./StoneFrame";
import { partAt, useAnatomyScroll } from "./useAnatomyScroll";
import styles from "./ScrollExperience.module.css";

const COLORS = [
  { name: "مشکی", hex: "#000000", opacity: 0 },
  { name: "سبز گرانیتی", hex: "#3B574A", opacity: .61 },
  { name: "سبز نعنایی", hex: "#6EB08C", opacity: .79 },
  { name: "نقره‌ای", hex: "#A2A2A2", opacity: .76 },
];

const PEDESTAL = "/images/mint-pedestal.webp";

function sceneAt(value: number) {
  if (value < .13) return "hero";
  if (value < .29) return "lift";
  if (value < .75) return "anatomy";
  return value < .92 ? "reassemble" : "landed";
}

export function ScrollExperience({ fontClass }: { fontClass: string }) {
  const track = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLElement>(null);
  const art = useRef<SVGSVGElement>(null);
  const port = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState("hero");
  const [activePart, setActivePart] = useState(0);
  const [color, setColor] = useState(0);
  const [sunLens, setSunLens] = useState(true);

  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  const easedProgress = useSpring(scrollYProgress, { stiffness: 190, damping: 32, mass: .36, restDelta: .0005 });
  const progress = reduced ? scrollYProgress : easedProgress;
  const visual = useTransform(progress, (value) => {
    if (!reduced) return value;
    const stills = { hero: 0, lift: .235, anatomy: .34, reassemble: .84, landed: 1 };
    return stills[sceneAt(value)];
  });
  const clean = useTransform(visual, [0, .023, .965, .991], [0, 1, 1, 0]);
  const backdrop = useTransform(visual, [0, .12, .23, .79, .913, 1], [1, 1, 0, 0, 1, 1]);
  const shadow = useTransform(visual, [0, .03, .12, .23, .81, .966, .991], [0, .72, .35, 0, 0, .86, 0]);
  const liftDistance = useTransform(visual, [0, .022, .18, .25, .79, .9, .969, .991], ["0%", "-1%", "-15%", "-17%", "-17%", "-8%", "-1%", "0%"]);
  const diagramDrop = useTransform(visual, [.242, .334, .70, .79], [0, 1, 1, 0]);
  const lift = useTransform(() => {
    const distance = liftDistance.get();
    const drop = diagramDrop.get();
    return drop ? `calc(${distance} + var(--short-diagram-drop, 0px) * ${drop})` : distance;
  });
  const photograph = useTransform(visual, [0, .021, .242, .258, .791, .806, .97, .991], [0, 1, 1, 0, 0, 1, 1, 0]);
  const turn = useTransform(visual, [0, .105, .25, .79, .93, 1], [0, 0, -12, -12, 0, 0]);
  const split = useTransform(visual, [.242, .258, .791, .806], [0, 1, 1, 0]);
  const spread = useTransform(visual, [.255, .332, .70, .792], [0, 1, 1, 0]);
  const intro = useTransform(visual, [0, .052, .13], [1, 1, 0]);
  const diagram = useTransform(visual, [.285, .33, .71, .75], [0, 1, 1, 0]);
  const ending = useTransform(visual, [.92, .985], [0, 1]);

  useMotionValueEvent(progress, "change", (value) => {
    setPhase(sceneAt(value));
    setActivePart(partAt(value));
  });

  const part = FRAME_PARTS[activePart];
  const showDiagram = phase === "anatomy";
  const showIntro = phase === "hero";
  const showEnding = phase === "landed";

  const jumpTo = useCallback((value: number) => {
    const trackElement = track.current;
    const pinnedElement = pin.current;
    if (!trackElement || !pinnedElement) return;
    const start = trackElement.getBoundingClientRect().top + window.scrollY;
    const distance = trackElement.offsetHeight - pinnedElement.offsetHeight;
    window.scrollTo({ top: start + distance * value, behavior: reduced ? "instant" : "smooth" });
  }, [reduced]);
  useAnatomyScroll(pin, scrollYProgress, jumpTo);

  const selectedColor = COLORS[color];
  const previewing = showEnding && (color !== 0 || !sunLens);
  const config: GlassesConfig = {
    shape: "rectangle",
    finish: "glossy",
    frameColor: selectedColor.hex,
    templeColor: selectedColor.hex,
    lens: sunLens ? "smoke" : "clear",
  };

  return (
    <div className={`${styles.experience} ${fontClass}`} data-home-experience>
      <div ref={track} className={styles.track} data-home-track>
        <span id="the-details" className={styles.detailsAnchor} aria-hidden="true" />
        <span id="your-next-frame" className={styles.landedAnchor} aria-hidden="true" />
        <span id="your-lens" className={styles.landedAnchor} aria-hidden="true" />
        <span id="your-color" className={styles.landedAnchor} aria-hidden="true" />
        <section
          id="first-look"
          ref={pin}
          className={styles.pinned}
          aria-labelledby="home-title"
          data-home-pin
          data-phase={phase}
          data-part={showDiagram ? part.id : undefined}
        >
          <motion.div className={styles.photoMat} style={{ opacity: backdrop }} data-home-pedestal>
            <div className={styles.plane}>
              <Image fill unoptimized loading="eager" fetchPriority="high" src={STONE_PHOTO} alt="عینک آفتابی مشکی روی پایهٔ سنگی با لایهٔ شیشه‌ای سبز" />
              <motion.div className={styles.cleanPlate} style={{ opacity: previewing ? 1 : clean }} aria-hidden="true">
                <Image fill unoptimized loading="eager" src={PEDESTAL} alt="" />
              </motion.div>
            </div>
          </motion.div>

          <div className={styles.productMat} aria-hidden="true">
            <div className={styles.plane}>
              <motion.div className={styles.contactShadow} style={{ opacity: shadow }} />
              <motion.div className={styles.movingFrame} style={{ y: lift }} data-home-frame>
                <motion.div
                  className={styles.layer}
                  style={{ opacity: previewing ? 1 : photograph, rotateY: turn, transformPerspective: 900, originX: .29, originY: .55 }}
                  data-home-photo
                >
                  <StoneFrame
                    className={styles.frameArt}
                    tint={previewing ? { color: selectedColor.hex, opacity: selectedColor.opacity } : undefined}
                    clearLens={previewing && !sunLens}
                  />
                </motion.div>
                <motion.div className={styles.layer} style={{ opacity: split }} data-home-split>
                  <FrameAnatomy spread={spread} part={part} artRef={art} />
                </motion.div>
              </motion.div>
            </div>
          </div>

          <motion.div className={styles.intro} style={{ opacity: intro }} inert={!showIntro}>
            <p className={styles.eyebrow}><Focus size={16} aria-hidden="true" /> عینک ساهور</p>
            <h1 id="home-title">دنیا را از{" "}<br /><em>زاویهٔ خودت</em> ببین.</h1>
            <p className={styles.description}>از روی سنگ تا جزئیات لولا، این عینک را از نزدیک ببین.</p>
            <div className={styles.actions}>
              <Link href="/shop" className={styles.primaryButton}>دیدن کالکشن</Link>
              <Link href="/booking" className={styles.secondaryButton}>رزرو معاینهٔ چشم</Link>
            </div>
          </motion.div>

          <motion.a
            href="#the-details"
            className={styles.scrollPrompt}
            style={{ opacity: intro }}
            inert={!showIntro}
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              jumpTo(FRAME_PARTS[0].progress);
            }}
          >
            <span className={styles.scrollCircle}><ChevronDown size={17} aria-hidden="true" /></span>
            کشف اجزای عینک
          </motion.a>

          <motion.div className={styles.anatomy} style={{ opacity: diagram }} inert={!showDiagram} aria-hidden={!showDiagram}>
            <FrameLeader stage={pin} art={art} port={port} point={part.point} lift={lift} active={showDiagram} />
            <div className={styles.partPanel}>
              <span ref={port} className={styles.port} aria-hidden="true" />
              <p className={styles.eyebrow}>نمای انفجاری <span className={styles.viewAngle}>۴۵ درجه</span></p>
              <div aria-live="polite" aria-atomic="true" data-home-part-copy>
                <div key={part.id} className={styles.partCopy}>
                  <h2>{part.title}</h2>
                  <p className={styles.description}>{part.description}</p>
                </div>
              </div>
              <p className={styles.partHint}>برای دیدن قطعهٔ بعدی اسکرول کن</p>
              <div className={styles.partButtons} role="group" aria-label="اجزای عینک">
                {FRAME_PARTS.map((item) => (
                  <button key={item.id} type="button" aria-pressed={part.id === item.id} onClick={() => jumpTo(item.progress)}>
                    {item.name}
                  </button>
                ))}
              </div>
            </div>
            <button type="button" className={styles.returnButton} onClick={() => jumpTo(1)}>
              برگشت عینک روی سنگ
            </button>
          </motion.div>

          <motion.div className={`${styles.ending} ${styles.glassPanel}`} style={{ opacity: ending }} inert={!showEnding} aria-hidden={!showEnding}>
            <h2>رنگ و عدسی <em>به انتخاب تو.</em></h2>
            <div className={styles.options}>
              <div className={styles.lensSwitch} role="group" aria-label="پیش‌نمایش نوع عدسی">
                <button type="button" aria-pressed={sunLens} onClick={() => setSunLens(true)}><Sun size={17} aria-hidden="true" />آفتابی</button>
                <button type="button" aria-pressed={!sunLens} onClick={() => setSunLens(false)}><Eye size={17} aria-hidden="true" />شفاف</button>
              </div>
              <div className={styles.colorChoices} role="group" aria-label="انتخاب رنگ عینک">
                {COLORS.map((item, index) => (
                  <button
                    key={item.hex}
                    type="button"
                    className={styles.swatch}
                    style={{ backgroundColor: item.hex }}
                    aria-label={item.name}
                    aria-pressed={color === index}
                    title={item.name}
                    onClick={() => setColor(index)}
                  >
                    {color === index && <Check size={15} aria-hidden="true" />}
                  </button>
                ))}
              </div>
            </div>
            <p className="sr-only" aria-live="polite">
              {selectedColor.name}، عدسی {sunLens ? "آفتابی" : "شفاف"}
            </p>
            <div className={styles.actions}>
              <Link href={`/configurator?${encodeConfig(config)}`} className={styles.primaryButton}>
                ادامهٔ طراحی در استودیو <Glasses size={18} aria-hidden="true" />
              </Link>
              <Link href="/shop" className={styles.secondaryButton}>دیدن کالکشن</Link>
            </div>
          </motion.div>

          <div className={styles.progress} aria-hidden="true"><motion.div style={{ scaleX: progress }} /></div>
        </section>
      </div>

    </div>
  );
}
