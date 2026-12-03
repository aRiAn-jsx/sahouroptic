// Shared geometry for the procedural glasses: the same outlines feed the
// three.js model (3D) and the SVG thumbnails (2D), so a product always looks
// the same in its card and in its 3D viewer.

export type FrameShape =
  | "round"
  | "rectangle"
  | "cateye"
  | "aviator"
  | "hexagon"
  | "panto";

export type Pt = [number, number];

const SEG = 96;

function superellipse(a: number, b: number, n: number): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i < SEG; i++) {
    const t = (i / SEG) * Math.PI * 2;
    const c = Math.cos(t);
    const s = Math.sin(t);
    const x = a * Math.sign(c) * Math.pow(Math.abs(c), 2 / n);
    const y = b * Math.sign(s) * Math.pow(Math.abs(s), 2 / n);
    pts.push([x, y]);
  }
  return pts;
}

function roundedPolygon(r: number, sides: number, rot: number, round: number, sy = 1): Pt[] {
  const corners: Pt[] = [];
  for (let i = 0; i < sides; i++) {
    const t = rot + (i / sides) * Math.PI * 2;
    corners.push([Math.cos(t) * r, Math.sin(t) * r * sy]);
  }
  const pts: Pt[] = [];
  const per = Math.floor(SEG / sides);
  for (let i = 0; i < sides; i++) {
    const p0 = corners[(i - 1 + sides) % sides];
    const p1 = corners[i];
    const p2 = corners[(i + 1) % sides];
    // quadratic bezier around each corner
    const a: Pt = [p1[0] + (p0[0] - p1[0]) * round, p1[1] + (p0[1] - p1[1]) * round];
    const b: Pt = [p1[0] + (p2[0] - p1[0]) * round, p1[1] + (p2[1] - p1[1]) * round];
    for (let k = 0; k < per; k++) {
      const t = k / per;
      const x = (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * p1[0] + t * t * b[0];
      const y = (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * p1[1] + t * t * b[1];
      pts.push([x, y]);
    }
  }
  return pts;
}

/**
 * Outline of the RIGHT lens (viewer's right) in local coordinates.
 * +x points outward (towards the temple), -x towards the bridge.
 * Points are counter-clockwise.
 */
export function lensOutline(shape: FrameShape): Pt[] {
  switch (shape) {
    case "round":
      return superellipse(0.5, 0.5, 2.15);
    case "rectangle":
      return superellipse(0.6, 0.4, 4.2);
    case "cateye":
      return superellipse(0.58, 0.43, 2.8).map(([x, y]) => {
        // lift the upper-outer corner into a wing
        const lift = Math.max(0, x / 0.58) ** 2.2 * Math.max(0, y / 0.43) * 0.2;
        const pull = Math.max(0, x / 0.58) ** 3 * Math.max(0, y / 0.43) * 0.08;
        return [x + pull, y + lift - (y < 0 ? Math.max(0, -x / 0.58) * 0.05 : 0)];
      });
    case "aviator":
      return superellipse(0.58, 0.48, 2.3).map(([x, y]) => {
        // teardrop: deeper bottom, drooping towards the nose
        if (y < 0) {
          const k = 1 + 0.32 * (0.5 - x / 1.16);
          return [x + y * 0.1, y * k * 1.12];
        }
        return [x, y * 0.86 + 0.03];
      });
    case "hexagon":
      return roundedPolygon(0.58, 6, 0, 0.12, 0.82);
    case "panto":
      return superellipse(0.54, 0.47, 2.4).map(([x, y]) => {
        // flat brow line, round bottom
        if (y > 0.3) return [x, 0.3 + (y - 0.3) * 0.35];
        return [x, y];
      });
  }
}

export function outlineBounds(pts: Pt[]) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const [x, y] of pts) {
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }
  return { minX, maxX, minY, maxY, w: maxX - minX, h: maxY - minY };
}

/** Offset a closed CCW outline outward by d along its normals. */
export function offsetOutline(pts: Pt[], d: number): Pt[] {
  const n = pts.length;
  return pts.map((p, i) => {
    const a = pts[(i - 1 + n) % n];
    const b = pts[(i + 1) % n];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    return [p[0] + (dy / len) * d, p[1] - (dx / len) * d];
  });
}

export const BRIDGE_HALF = 0.16;

/** Horizontal centre of the right lens so the inner edges meet the bridge. */
export function lensCenterX(shape: FrameShape, rim: number) {
  const b = outlineBounds(lensOutline(shape));
  return BRIDGE_HALF + rim - b.minX;
}

export const SHAPE_META: Record<FrameShape, { fa: string; en: string; faces: string[] }> = {
  round: { fa: "گرد", en: "Round", faces: ["square", "heart", "diamond"] },
  rectangle: { fa: "مستطیلی", en: "Rectangle", faces: ["round", "oval"] },
  cateye: { fa: "گربه‌ای", en: "Cat-eye", faces: ["heart", "round", "oval"] },
  aviator: { fa: "خلبانی", en: "Aviator", faces: ["square", "oval", "heart"] },
  hexagon: { fa: "هندسی", en: "Geometric", faces: ["round", "oval", "diamond"] },
  panto: { fa: "پنتو", en: "Panto", faces: ["square", "diamond", "oval"] },
};

export const SHAPES = Object.keys(SHAPE_META) as FrameShape[];
