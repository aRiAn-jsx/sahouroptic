import { useId, type RefObject } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";
import { PHOTO_VIEW } from "./StoneFrame";
import styles from "./ScrollExperience.module.css";

export const FRAME_PARTS = [
  {
    id: "frame",
    name: "فریم",
    title: "قاب براق و پل یکپارچه",
    description: "دو قاب با گوشه‌های نرم در پل میانی به هم می‌رسند. نور روی لبه‌های صیقلی، انحنای فریم را مشخص می‌کند.",
    progress: .34,
    point: [300, 470],
  },
  {
    id: "lenses",
    name: "عدسی‌ها",
    title: "دو عدسی دودی",
    description: "هر عدسی از قاب خودش جدا می‌شود تا شکل لبه و انحنای سطح آن را از نزدیک ببینی.",
    progress: .45,
    point: [385, 650],
  },
  {
    id: "hinges",
    name: "لولاها",
    title: "اتصال فریم و دسته",
    description: "لولاها در دو گوشهٔ فریم قرار دارند و به دسته‌ها اجازه می‌دهند برای قرار گرفتن در جعبه جمع شوند.",
    progress: .56,
    point: [571, 509],
  },
  {
    id: "temples",
    name: "دسته‌ها",
    title: "دو دسته با انتهای خمیده",
    description: "امتداد براق دسته‌ها به یک خم نرم می‌رسد. نمای بازشده محل اتصال هر دسته به لولا را نشان می‌دهد.",
    progress: .67,
    point: [576, 347],
  },
] as const;

type Part = typeof FRAME_PARTS[number];

const SPRITES = [
  { id: "far-temple", part: "temples", bounds: [72, 48, 664, 188], from: [-19, 34] },
  { id: "near-temple", part: "temples", bounds: [807, 91, 657, 203], from: [-30, 75] },
  { id: "frame", part: "frame", bounds: [103, 331, 847, 401], from: [14, -74] },
  { id: "far-lens", part: "lenses", bounds: [165, 741, 286, 238], from: [9, -234] },
  { id: "near-lens", part: "lenses", bounds: [534, 771, 305, 241], from: [5, -213] },
  { id: "far-hinge", part: "hinges", bounds: [1071, 490, 135, 130], from: [-80, -84] },
  { id: "near-hinge", part: "hinges", bounds: [1287, 490, 137, 132], from: [-159, -66] },
] as const;

const ART_ORIGIN = { x: 96, y: 274 };
const ART_SCALE = .42;

function AnatomySprite({
  sprite,
  spread,
  imageId,
  active,
}: {
  sprite: typeof SPRITES[number];
  spread: MotionValue<number>;
  imageId: string;
  active: boolean;
}) {
  const [left, top, width, height] = sprite.bounds;
  const x = useTransform(spread, [0, 1], [sprite.from[0], 0]);
  const y = useTransform(spread, [0, 1], [sprite.from[1], 0]);
  const hardware = useTransform(spread, [.18, .85], [0, 1]);

  return (
    <motion.g style={{ x, y, opacity: sprite.part === "hinges" ? hardware : 1 }} className={active ? styles.highlighted : undefined}>
      <svg
        x={ART_ORIGIN.x + left * ART_SCALE}
        y={ART_ORIGIN.y + top * ART_SCALE}
        width={width * ART_SCALE}
        height={height * ART_SCALE}
        viewBox={sprite.bounds.join(" ")}
      >
        <use href={`#${imageId}`} />
      </svg>
    </motion.g>
  );
}

export function FrameAnatomy({
  spread,
  part,
  artRef,
}: {
  spread: MotionValue<number>;
  part: Part;
  artRef: RefObject<SVGSVGElement | null>;
}) {
  const id = useId();
  const guides = useTransform(spread, [.55, 1], [0, 1]);
  const imageId = `${id}-exploded`;

  return (
    <svg ref={artRef} className={styles.frameArt} viewBox={PHOTO_VIEW} aria-hidden="true" focusable="false" data-frame-anatomy={part.id}>
      <defs>
        <image id={imageId} href="/images/mint-exploded.webp" width="1536" height="1024" />
      </defs>
      <motion.g className={styles.assemblyGuides} style={{ opacity: guides }} fill="none">
        <path d="M135 405H712 M135 566H712 M221 415V694 M382 434V707" />
        <path d="M139 407h-18v18 M708 407h18v18 M139 708h-18v-18 M708 708h18v-18" />
      </motion.g>
      {SPRITES.map((sprite) => (
        <AnatomySprite
          key={sprite.id}
          sprite={sprite}
          spread={spread}
          imageId={imageId}
          active={sprite.part === part.id}
        />
      ))}
    </svg>
  );
}
