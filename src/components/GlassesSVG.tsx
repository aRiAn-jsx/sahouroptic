import { useId } from "react";
import {
  BRIDGE_HALF,
  lensCenterX,
  lensOutline,
  offsetOutline,
  outlineBounds,
  type Pt,
} from "@/lib/shapes";
import { LENSES, type GlassesConfig } from "@/lib/options";

function path(pts: Pt[], dx: number, mirror: boolean) {
  return (
    pts
      .map(([x, y], i) => {
        const X = (mirror ? -(x + dx) : x + dx).toFixed(3);
        const Y = (-y).toFixed(3);
        return `${i === 0 ? "M" : "L"}${X} ${Y}`;
      })
      .join(" ") + " Z"
  );
}

/** Front-view vector render of the procedural frame, used in product cards. */
export function GlassesSVG({
  config,
  className,
}: {
  config: GlassesConfig;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  const metal = config.finish === "metal";
  const rim = metal ? 0.034 : 0.085;
  const inner = lensOutline(config.shape);
  const outer = offsetOutline(inner, rim);
  const cx = lensCenterX(config.shape, rim);
  const b = outlineBounds(outer);
  const lens = LENSES[config.lens];
  const W = cx + b.maxX + 0.18;
  const top = b.maxY + 0.12;
  const bottom = -b.minY + 0.12;
  const frameFill =
    config.finish === "tortoise" ? `url(#tort-${id})` : metal ? `url(#metal-${id})` : config.frameColor;
  const opacity = config.finish === "crystal" ? 0.6 : 1;
  const bridgeY = -(b.maxY * (metal ? 0.42 : 0.38));
  const hingeY = -(b.maxY * 0.45);
  const lensOpacity = lens.sun ? (config.lens === "rose" ? 0.45 : 0.85) : 0.08;

  return (
    <svg
      viewBox={`${-W} ${-top} ${W * 2} ${top + bottom}`}
      className={className}
      aria-hidden
    >
      <defs>
        <linearGradient id={`metal-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="0.35" stopColor={config.frameColor} />
          <stop offset="0.7" stopColor={config.frameColor} stopOpacity="0.75" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.6" />
        </linearGradient>
        <pattern id={`tort-${id}`} width="0.5" height="0.5" patternUnits="userSpaceOnUse">
          <rect width="0.5" height="0.5" fill="#3b1d0a" />
          <ellipse cx="0.12" cy="0.1" rx="0.09" ry="0.05" fill="#a8621f" opacity="0.8" />
          <ellipse cx="0.36" cy="0.3" rx="0.11" ry="0.06" fill="#c98a3a" opacity="0.7" />
          <ellipse cx="0.2" cy="0.4" rx="0.06" ry="0.04" fill="#7a3e12" />
        </pattern>
        <linearGradient id={`lens-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={lens.color} stopOpacity={lensOpacity} />
          <stop
            offset="1"
            stopColor={lens.color}
            stopOpacity={config.lens === "gradient" ? 0.15 : lensOpacity * 0.85}
          />
        </linearGradient>
        <linearGradient id={`shine-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="0.4" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.75" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.25" />
        </linearGradient>
      </defs>
      {[false, true].map((mirror) => (
        <g key={String(mirror)}>
          <path d={path(inner, cx, mirror)} fill={`url(#lens-${id})`} />
          <path d={path(inner, cx, mirror)} fill={`url(#shine-${id})`} />
          <path
            d={`${path(outer, cx, mirror)} ${path(inner, cx, mirror)}`}
            fill={frameFill}
            fillRule="evenodd"
            opacity={opacity}
          />
          {/* hinge stub */}
          <rect
            x={mirror ? -(cx + b.maxX + 0.1) : cx + b.maxX - 0.04}
            y={hingeY - 0.06}
            width={0.14}
            height={0.12}
            rx={0.03}
            fill={frameFill}
            opacity={opacity}
          />
        </g>
      ))}
      <path
        d={`M${-(BRIDGE_HALF + rim * 0.6)} ${bridgeY} Q0 ${bridgeY - (metal ? 0.16 : 0.1)} ${
          BRIDGE_HALF + rim * 0.6
        } ${bridgeY}`}
        stroke={frameFill}
        strokeWidth={metal ? 0.045 : 0.11}
        fill="none"
        strokeLinecap="round"
        opacity={opacity}
      />
      {config.shape === "aviator" && (
        <path
          d={`M${-(cx - 0.05)} ${-(b.maxY - 0.03)} Q0 ${-(b.maxY + 0.01)} ${cx - 0.05} ${-(b.maxY - 0.03)}`}
          stroke={frameFill}
          strokeWidth={0.04}
          fill="none"
        />
      )}
    </svg>
  );
}
