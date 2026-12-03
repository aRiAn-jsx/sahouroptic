import { useId } from "react";

export const STONE_PHOTO = "/images/mint-hero.webp";
const STONE_CUTOUT = "/images/mint-cutout.webp";
const PHOTO_WIDTH = 1344;
const PHOTO_HEIGHT = 756;
export const PHOTO_VIEW = `0 0 ${PHOTO_WIDTH} ${PHOTO_HEIGHT}`;

const LENS_OUTLINES = [
  "M172 369 C176 350 191 348 210 354 C233 358 254 369 269 380 C282 392 280 410 272 429 C262 451 254 461 235 462 C214 464 197 452 188 438 C177 421 170 393 172 369Z",
  "M326 405 C333 388 350 385 368 387 C393 388 416 395 431 406 C444 416 443 434 436 453 C429 475 420 488 405 490 C382 494 357 485 343 472 C330 458 318 425 326 405Z",
] as const;

export function StoneFrame({
  className,
  tint,
  clearLens = false,
}: {
  className?: string;
  tint?: { color: string; opacity: number };
  clearLens?: boolean;
}) {
  const id = useId();
  const lensPath = LENS_OUTLINES.join(" ");

  return (
    <svg
      className={className}
      viewBox={PHOTO_VIEW}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <mask id={`${id}-rim`} maskUnits="userSpaceOnUse" x="0" y="0" width={PHOTO_WIDTH} height={PHOTO_HEIGHT}>
          <rect width={PHOTO_WIDTH} height={PHOTO_HEIGHT} fill="white" />
          <path d={lensPath} fill="black" />
        </mask>
        <linearGradient id={`${id}-clear`} x2="0" y2="1">
          <stop stopColor="#e7e4d8" stopOpacity=".34" />
          <stop offset=".56" stopColor="#bdd2d0" stopOpacity=".13" />
          <stop offset="1" stopColor="#c5d0cd" stopOpacity=".24" />
        </linearGradient>
        {tint && tint.opacity > 0 && (
          <filter id={`${id}-tint`} colorInterpolationFilters="sRGB">
            <feFlood floodColor={tint.color} floodOpacity={tint.opacity} result="color" />
            <feComposite in="color" in2="SourceAlpha" operator="in" />
          </filter>
        )}
      </defs>
      <g>
        <image href={STONE_CUTOUT} width={PHOTO_WIDTH} height={PHOTO_HEIGHT} mask={clearLens ? `url(#${id}-rim)` : undefined} />
        {tint && tint.opacity > 0 && (
          <image
            href={STONE_CUTOUT}
            width={PHOTO_WIDTH}
            height={PHOTO_HEIGHT}
            filter={`url(#${id}-tint)`}
            mask={`url(#${id}-rim)`}
            style={{ mixBlendMode: "screen" }}
          />
        )}
        {clearLens && <path d={lensPath} fill={`url(#${id}-clear)`} stroke="#ddd6c940" strokeWidth="2" />}
      </g>
    </svg>
  );
}
