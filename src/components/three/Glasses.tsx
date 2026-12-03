"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import {
  BRIDGE_HALF,
  lensCenterX,
  lensOutline,
  offsetOutline,
  outlineBounds,
  type Pt,
} from "@/lib/shapes";
import { LENSES, type GlassesConfig } from "@/lib/options";

/* ------------------------------------------------------------------ */
/* textures                                                            */
/* ------------------------------------------------------------------ */

let tortoiseTex: THREE.CanvasTexture | null = null;
function getTortoiseTexture() {
  if (tortoiseTex || typeof document === "undefined") return tortoiseTex;
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#3b1d0a";
  g.fillRect(0, 0, 512, 512);
  const tones = ["#7a3e12", "#a8621f", "#c98a3a", "#2a1206", "#5c2c0c"];
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 260; i++) {
    const x = rnd() * 512;
    const y = rnd() * 512;
    const r = 8 + rnd() * 46;
    const grd = g.createRadialGradient(x, y, 0, x, y, r);
    const col = tones[Math.floor(rnd() * tones.length)];
    grd.addColorStop(0, col);
    grd.addColorStop(1, "rgba(0,0,0,0)");
    g.globalAlpha = 0.55 + rnd() * 0.45;
    g.fillStyle = grd;
    g.beginPath();
    g.ellipse(x, y, r, r * (0.4 + rnd() * 0.8), rnd() * Math.PI, 0, Math.PI * 2);
    g.fill();
  }
  tortoiseTex = new THREE.CanvasTexture(c);
  tortoiseTex.wrapS = tortoiseTex.wrapT = THREE.RepeatWrapping;
  tortoiseTex.repeat.set(1.6, 1.6);
  tortoiseTex.colorSpace = THREE.SRGBColorSpace;
  return tortoiseTex;
}

let gradientTex: THREE.CanvasTexture | null = null;
function getGradientAlpha() {
  if (gradientTex || typeof document === "undefined") return gradientTex;
  const c = document.createElement("canvas");
  c.width = 4;
  c.height = 256;
  const g = c.getContext("2d")!;
  const grd = g.createLinearGradient(0, 0, 0, 256);
  grd.addColorStop(0, "#f2f2f2");
  grd.addColorStop(0.45, "#a0a0a0");
  grd.addColorStop(1, "#1a1a1a");
  g.fillStyle = grd;
  g.fillRect(0, 0, 4, 256);
  gradientTex = new THREE.CanvasTexture(c);
  // extrude UVs are in shape units (~ -0.6..0.6), map them to 0..1
  gradientTex.repeat.set(1, 1 / 1.2);
  gradientTex.offset.set(0, 0.5);
  return gradientTex;
}

/* ------------------------------------------------------------------ */
/* geometry helpers                                                    */
/* ------------------------------------------------------------------ */

function toShape(pts: Pt[]) {
  const s = new THREE.Shape();
  s.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
  s.closePath();
  return s;
}

function toPath(pts: Pt[]) {
  const p = new THREE.Path();
  // holes must wind opposite to the outer contour
  const rev = [...pts].reverse();
  p.moveTo(rev[0][0], rev[0][1]);
  for (let i = 1; i < rev.length; i++) p.lineTo(rev[i][0], rev[i][1]);
  p.closePath();
  return p;
}

/** side profile of a temple arm: x = length (0 → back), y = height */
function templeShape(thick: number, metal: boolean) {
  const L = 2.55;
  const center = (t: number): Pt => {
    const x = t * L;
    // gentle drop then ear bend
    const bend = t > 0.78 ? Math.pow((t - 0.78) / 0.22, 2) * 0.32 : 0;
    return [x, -0.02 * t - bend];
  };
  const halfH = (t: number) => {
    const base = metal ? 0.026 : thick * 0.62;
    const hinge = t < 0.08 ? (1 - t / 0.08) * (metal ? 0.02 : 0.035) : 0;
    const tip = t > 0.85 ? 1 + (t - 0.85) * 1.6 : 1 - t * 0.35;
    return base * tip + hinge;
  };
  const top: Pt[] = [];
  const bot: Pt[] = [];
  const N = 60;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const [x, y] = center(t);
    const [x2, y2] = center(Math.min(1, t + 0.01));
    const [x1, y1] = center(Math.max(0, t - 0.01));
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    const nx = -dy / len;
    const ny = dx / len;
    const h = halfH(t);
    top.push([x + nx * h, y + ny * h]);
    bot.push([x - nx * h, y - ny * h]);
  }
  return toShape([...bot, ...top.reverse()]);
}

/* ------------------------------------------------------------------ */
/* materials                                                           */
/* ------------------------------------------------------------------ */

function useDisposable<T extends THREE.Material>(m: T) {
  useEffect(() => () => m.dispose(), [m]);
  return m;
}

function useFrameMaterial(finish: GlassesConfig["finish"], color: string) {
  return useDisposable(useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({ color });
    switch (finish) {
      case "glossy":
        m.roughness = 0.18;
        m.clearcoat = 1;
        m.clearcoatRoughness = 0.05;
        break;
      case "matte":
        m.roughness = 0.75;
        m.sheen = 0.4;
        m.sheenColor = new THREE.Color("#ffffff");
        break;
      case "metal":
        m.metalness = 1;
        m.roughness = 0.22;
        break;
      case "tortoise":
        m.map = getTortoiseTexture();
        m.color = new THREE.Color(color).lerp(new THREE.Color("#ffffff"), 0.75);
        m.roughness = 0.2;
        m.clearcoat = 1;
        m.clearcoatRoughness = 0.04;
        break;
      case "crystal":
        m.transmission = 0.92;
        m.thickness = 0.35;
        m.roughness = 0.08;
        m.ior = 1.49;
        m.attenuationColor = new THREE.Color(color);
        m.attenuationDistance = 0.18;
        m.color = new THREE.Color(color).lerp(new THREE.Color("#ffffff"), 0.55);
        m.clearcoat = 1;
        break;
    }
    return m;
  }, [finish, color]));
}

function useLensMaterial(lens: GlassesConfig["lens"]) {
  return useDisposable(useMemo(() => {
    const info = LENSES[lens];
    const m = new THREE.MeshPhysicalMaterial({
      color: info.color,
      roughness: 0.02,
      ior: 1.6,
      clearcoat: 1,
      clearcoatRoughness: 0,
      side: THREE.DoubleSide,
      envMapIntensity: 1.4,
    });
    if (lens === "clear") {
      m.transmission = 1;
      m.thickness = 0.12;
      m.color = new THREE.Color("#ffffff");
    } else if (lens === "blue") {
      m.transmission = 1;
      m.thickness = 0.12;
      m.color = new THREE.Color("#e6f0ff");
      m.iridescence = 1;
      m.iridescenceIOR = 1.8;
      m.iridescenceThicknessRange = [220, 420];
    } else if (lens.startsWith("mirror")) {
      m.metalness = 0.92;
      m.roughness = 0.06;
      m.transparent = true;
      m.opacity = 0.96;
      m.iridescence = 0.6;
      m.iridescenceIOR = 2;
    } else if (lens === "gradient") {
      m.transparent = true;
      m.alphaMap = getGradientAlpha();
      m.opacity = 0.98;
      m.depthWrite = false;
    } else {
      m.transparent = true;
      m.opacity = lens === "rose" ? 0.5 : 0.86;
      m.depthWrite = false;
    }
    return m;
  }, [lens]));
}

/* ------------------------------------------------------------------ */
/* the model                                                           */
/* ------------------------------------------------------------------ */

export interface GlassesProps {
  config: GlassesConfig;
  /** 0 = temples open, 1 = folded */
  fold?: number;
  foldRef?: React.RefObject<number>;
}

export function Glasses({ config, fold = 0, foldRef }: GlassesProps) {
  const metal = config.finish === "metal";
  const rim = metal ? 0.034 : 0.085;
  const depth = metal ? 0.035 : 0.075;
  const frameMat = useFrameMaterial(config.finish, config.frameColor);
  const templeMat = useFrameMaterial(
    config.finish,
    config.finish === "metal" ? config.frameColor : config.templeColor,
  );
  const lensMat = useLensMaterial(config.lens);
  const padMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#ffffff",
        transmission: 1,
        roughness: 0.15,
        thickness: 0.05,
      }),
    [],
  );

  const geo = useMemo(() => {
    const inner = lensOutline(config.shape);
    const outer = offsetOutline(inner, rim);
    const b = outlineBounds(outer);
    const cx = lensCenterX(config.shape, rim);

    const rimShape = toShape(outer);
    rimShape.holes.push(toPath(inner));
    const rimGeo = new THREE.ExtrudeGeometry(rimShape, {
      depth,
      bevelEnabled: true,
      bevelThickness: metal ? 0.008 : 0.018,
      bevelSize: metal ? 0.008 : 0.016,
      bevelSegments: 4,
      curveSegments: 8,
    });
    rimGeo.translate(0, 0, -depth / 2);
    rimGeo.computeVertexNormals();

    const lensGeo = new THREE.ExtrudeGeometry(toShape(offsetOutline(inner, 0.012)), {
      depth: 0.012,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.006,
      bevelSegments: 2,
    });
    lensGeo.translate(0, 0, -0.006);

    // bridge: arched tube connecting inner rims
    const innerTopY = b.maxY * (metal ? 0.42 : 0.38);
    const bridgeCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-(BRIDGE_HALF + rim * 0.6), innerTopY, 0),
      new THREE.Vector3(0, innerTopY + (metal ? 0.1 : 0.06), 0.03),
      new THREE.Vector3(BRIDGE_HALF + rim * 0.6, innerTopY, 0),
    );
    const bridgeGeo = metal
      ? new THREE.TubeGeometry(bridgeCurve, 32, 0.022, 10, false)
      : new THREE.TubeGeometry(bridgeCurve, 32, 0.06, 12, false);
    if (!metal) bridgeGeo.scale(1, 1, depth / 0.11);

    // brow bar for aviators (double bridge)
    let browGeo: THREE.BufferGeometry | null = null;
    if (config.shape === "aviator") {
      const y = b.maxY - 0.03;
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-(cx - 0.05), y, 0),
        new THREE.Vector3(0, y + 0.02, 0.02),
        new THREE.Vector3(cx - 0.05, y, 0),
      );
      browGeo = new THREE.TubeGeometry(curve, 40, 0.02, 10, false);
    }

    // hinge block at the outer edge
    const hingeY = b.maxY * 0.45;
    const hingeX = cx + b.maxX - rim * 0.4;
    const hingeGeo = new THREE.BoxGeometry(metal ? 0.06 : 0.11, metal ? 0.07 : 0.15, 0.16);

    const templeGeo = new THREE.ExtrudeGeometry(templeShape(rim, metal), {
      depth: metal ? 0.022 : 0.05,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 3,
      curveSegments: 4,
    });
    templeGeo.translate(0, 0, -(metal ? 0.011 : 0.025));

    return { rimGeo, lensGeo, bridgeGeo, browGeo, hingeGeo, templeGeo, cx, hingeX, hingeY, b };
  }, [config.shape, rim, depth, metal]);

  useEffect(
    () => () => {
      Object.values(geo).forEach((g) => {
        if (g instanceof THREE.BufferGeometry) g.dispose();
      });
    },
    [geo],
  );

  const leftTemple = useRef<THREE.Group>(null);
  const rightTemple = useRef<THREE.Group>(null);
  const foldCur = useRef(fold);

  useFrame((_, dt) => {
    const target = foldRef ? foldRef.current ?? 0 : fold;
    foldCur.current = THREE.MathUtils.damp(foldCur.current, target, 6, dt);
    // both sides live in mirrored local spaces, so the same sign folds inward
    const a = foldCur.current;
    if (rightTemple.current) rightTemple.current.rotation.y = -0.05 + a * 1.5;
    if (leftTemple.current) leftTemple.current.rotation.y = -0.05 + a * 1.42;
  });

  const side = (dir: 1 | -1, templeRef: React.RefObject<THREE.Group | null>) => (
    <group scale={[dir, 1, 1]}>
      <group position={[geo.cx, 0, 0]}>
        <mesh geometry={geo.rimGeo} material={frameMat} castShadow />
        <mesh geometry={geo.lensGeo} material={lensMat} renderOrder={2} />
      </group>
      <mesh
        geometry={geo.hingeGeo}
        material={frameMat}
        position={[geo.hingeX, geo.hingeY, -0.07]}
      />
      {metal && (
        <group>
          <mesh position={[BRIDGE_HALF + 0.07, -0.12, -0.12]} material={padMat} scale={[0.5, 1, 0.3]}>
            <sphereGeometry args={[0.07, 16, 16]} />
          </mesh>
          <mesh position={[BRIDGE_HALF + 0.04, -0.02, -0.06]} rotation={[0.8, 0, 0]} material={frameMat}>
            <cylinderGeometry args={[0.008, 0.008, 0.14, 6]} />
          </mesh>
        </group>
      )}
      {/* temple pivots at the hinge */}
      <group ref={templeRef} position={[geo.hingeX + 0.01, geo.hingeY, -0.14]}>
        <mesh
          geometry={geo.templeGeo}
          material={templeMat}
          rotation={[0, Math.PI / 2, 0]}
          castShadow
        />
      </group>
    </group>
  );

  return (
    <group>
      {side(1, rightTemple)}
      {side(-1, leftTemple)}
      <mesh geometry={geo.bridgeGeo} material={frameMat} />
      {geo.browGeo && <mesh geometry={geo.browGeo} material={frameMat} />}
    </group>
  );
}
