"use client";

import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import type { MotionValue } from "motion/react";
import * as THREE from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { LENSES, type GlassesConfig } from "@/lib/options";
import { lensCenterX, lensOutline, offsetOutline, outlineBounds, type Pt } from "@/lib/shapes";

export interface ScrollGlassesSceneProps {
  progress: MotionValue<number>;
  pointerX: MotionValue<number>;
  pointerY: MotionValue<number>;
  config: GlassesConfig;
  reducedMotion: boolean;
  onReady?: () => void;
  onFallback: () => void;
}

type Pose = { x: number; y: number; rx: number; ry: number; rz: number; width: number };

// x/y/width are viewport proportions, so the story keeps the same composition
// on a laptop and an ultrawide screen. These are physical, not RTL, positions.
const POSES: Pose[] = [
  { x: -0.205, y: -0.005, rx: 0.24, ry: -0.40, rz: 0.14, width: 0.48 },
  { x: -0.205, y: 0.005, rx: 0.41, ry: 0.71, rz: -0.12, width: 0.47 },
  { x: 0.205, y: -0.005, rx: 0.14, ry: -0.26, rz: -0.09, width: 0.46 },
  { x: -0.205, y: -0.005, rx: 0.29, ry: 0.42, rz: 0.15, width: 0.47 },
  { x: -0.205, y: -0.03, rx: 0.19, ry: -0.32, rz: 0.08, width: 0.46 },
];

function shapeFrom(points: Pt[]) {
  const shape = new THREE.Shape();
  points.forEach(([x, y], index) => index === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y));
  shape.closePath();
  return shape;
}

function wrap(x: number) {
  return -0.085 * (x / 1.7) ** 2;
}

function polish(geometry: THREE.ExtrudeGeometry, center = 0) {
  const position = geometry.getAttribute("position");
  for (let i = 0; i < position.count; i++) {
    position.setZ(i, position.getZ(i) + wrap(position.getX(i) + center));
  }
  geometry.deleteAttribute("normal");
  geometry.deleteAttribute("uv");
  const surface = mergeVertices(geometry, 0.00001);
  geometry.dispose();
  surface.computeVertexNormals();

  // Triangulation of the large faces can skew the smoothed normals on the bevel.
  const caps = surface.groups.find((group) => group.materialIndex === 0);
  const indices = surface.getIndex();
  if (caps && indices) {
    const points = surface.getAttribute("position");
    const normals = surface.getAttribute("normal");
    const normal = new THREE.Vector3();
    for (let i = caps.start; i < caps.start + caps.count; i++) {
      const vertex = indices.getX(i);
      const x = points.getX(vertex) + center;
      const facing = points.getZ(vertex) > wrap(x) ? 1 : -1;
      normal.set(0.17 * x / (1.7 ** 2), 0, 1).normalize().multiplyScalar(facing);
      normals.setXYZ(vertex, normal.x, normal.y, normal.z);
    }
  }
  return surface;
}

function opticalSurface(outline: Pt[], center: number) {
  const rings = 10;
  const steps = outline.length;
  const vertices = [0, 0, 0.092 + wrap(center)];
  const colors = [0.74, 0.83, 0.87];
  const indices: number[] = [];

  for (let ring = 1; ring <= rings; ring++) {
    const radius = ring / rings;
    for (let i = 0; i < steps; i++) {
      const x = outline[i][0] * radius;
      const y = outline[i][1] * radius;
      vertices.push(x, y, 0.092 - 0.074 * radius ** 2 + wrap(x + center));
      const shade = THREE.MathUtils.clamp(0.87 - y * 0.52, 0.52, 1);
      colors.push(shade * 0.86, shade * 0.96, shade);
      const current = 1 + (ring - 1) * steps + i;
      const next = 1 + (ring - 1) * steps + (i + 1) % steps;
      if (ring === 1) indices.push(0, current, next);
      else indices.push(current - steps, current, next, current - steps, next, next - steps);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function AcetateFrame({ config }: { config: GlassesConfig }) {
  const geometry = useMemo(() => {
    const rim = 0.145;
    const inner = lensOutline(config.shape);
    const outer = offsetOutline(inner, rim).map(([x, y]) => [
      x + 0.04 * Math.max(x, 0) * Math.max(y, 0),
      y + 0.12 * Math.max(y, 0) * x,
    ] as Pt);
    const bounds = outlineBounds(outer);
    const center = lensCenterX(config.shape, rim);
    const outline = shapeFrom(outer);
    const hole = new THREE.Path();
    [...inner].reverse().forEach(([x, y], index) => index === 0 ? hole.moveTo(x, y) : hole.lineTo(x, y));
    hole.closePath();
    outline.holes.push(hole);

    const frame = new THREE.ExtrudeGeometry(outline, {
      depth: 0.17,
      bevelEnabled: true,
      bevelThickness: 0.041,
      bevelSize: 0.034,
      bevelSegments: 8,
      curveSegments: 16,
    });
    frame.translate(0, 0, -0.085);
    const lens = opticalSurface(offsetOutline(inner, 0.016), center);

    const bridgeShape = new THREE.Shape();
    bridgeShape.moveTo(-0.26, 0.26);
    bridgeShape.bezierCurveTo(-0.13, 0.33, 0.13, 0.33, 0.26, 0.26);
    bridgeShape.lineTo(0.26, 0.095);
    bridgeShape.bezierCurveTo(0.10, 0.22, -0.10, 0.22, -0.26, 0.095);
    bridgeShape.closePath();
    const bridge = new THREE.ExtrudeGeometry(bridgeShape, {
      depth: 0.132,
      bevelEnabled: true,
      bevelThickness: 0.024,
      bevelSize: 0.018,
      bevelSegments: 7,
    });
    bridge.translate(0, 0, -0.066);

    const templeShape = new THREE.Shape();
    templeShape.moveTo(0, 0.12);
    templeShape.bezierCurveTo(0.65, 0.105, 1.45, 0.08, 1.83, 0.03);
    templeShape.bezierCurveTo(2.02, 0.01, 2.23, -0.10, 2.35, -0.30);
    templeShape.bezierCurveTo(2.40, -0.38, 2.32, -0.44, 2.26, -0.38);
    templeShape.bezierCurveTo(2.10, -0.20, 1.95, -0.15, 1.77, -0.15);
    templeShape.lineTo(0, -0.12);
    templeShape.closePath();
    const temple = new THREE.ExtrudeGeometry(templeShape, {
      depth: 0.085,
      bevelEnabled: true,
      bevelThickness: 0.023,
      bevelSize: 0.020,
      bevelSegments: 7,
      curveSegments: 20,
    });
    temple.translate(0, 0, -0.0425);
    return {
      frame: polish(frame, center),
      lens,
      bridge: polish(bridge),
      temple: polish(temple),
      center,
      edge: center + bounds.maxX,
      hingeY: bounds.maxY * 0.62,
    };
  }, [config.shape]);

  useEffect(() => () => {
    geometry.frame.dispose();
    geometry.lens.dispose();
    geometry.bridge.dispose();
    geometry.temple.dispose();
  }, [geometry]);

  const frameMaterial = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: config.frameColor,
    roughness: config.finish === "matte" ? 0.52 : 0.24,
    metalness: config.finish === "metal" ? 0.88 : 0.02,
    clearcoat: 1,
    clearcoatRoughness: 0.14,
    envMapIntensity: 1.35,
  }), [config.frameColor, config.finish]);
  const templeMaterial = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: config.templeColor,
    roughness: 0.23,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1,
  }), [config.templeColor]);
  const lensMaterial = useMemo(() => {
    const lens = LENSES[config.lens];
    return new THREE.MeshPhysicalMaterial({
      color: lens.sun ? lens.color : "#c4e6eb",
      vertexColors: true,
      metalness: lens.sun ? 0.17 : 0,
      roughness: lens.sun ? 0.135 : 0.09,
      ior: 1.52,
      clearcoat: 0.82,
      clearcoatRoughness: 0.12,
      specularColor: "#acd3d1",
      envMapIntensity: 1.6,
      transparent: true,
      opacity: lens.sun ? 0.92 : 0.26,
      depthWrite: false,
      side: THREE.DoubleSide,
      forceSinglePass: true,
    });
  }, [config.lens]);

  useEffect(() => () => frameMaterial.dispose(), [frameMaterial]);
  useEffect(() => () => templeMaterial.dispose(), [templeMaterial]);
  useEffect(() => () => lensMaterial.dispose(), [lensMaterial]);

  return (
    <group position={[0, 0.04, 0.55]}>
      {([-1, 1] as const).map((direction) => (
        <group key={direction} scale={[direction, 1, 1]}>
          <mesh geometry={geometry.frame} material={frameMaterial} position={[geometry.center, 0, 0]} />
          <mesh geometry={geometry.lens} material={lensMaterial} position={[geometry.center, 0, 0]} />
          <group position={[geometry.edge - 0.026, geometry.hingeY, -0.15]} rotation={[0, -0.10, 0]}>
            <mesh position={[-0.036, 0, -0.035]}>
              <cylinderGeometry args={[0.058, 0.058, 0.15, 24]} />
              <meshStandardMaterial color="#a38f70" metalness={0.82} roughness={0.31} />
            </mesh>
            <mesh geometry={geometry.temple} material={templeMaterial} rotation={[0, Math.PI / 2, 0]} />
            <mesh position={[0.058, 0.008, -0.33]} scale={[0.009, 0.022, 0.175]}>
              <sphereGeometry args={[1, 20, 12]} />
              <meshStandardMaterial color="#b4a184" metalness={0.87} roughness={0.29} />
            </mesh>
          </group>
          {[0, 0.071].map((offset) => (
            <mesh key={offset} position={[geometry.edge - 0.082, geometry.hingeY - offset + 0.026, 0.059]} scale={[1.55, 0.66, 0.34]}>
              <sphereGeometry args={[0.022, 18, 12]} />
              <meshStandardMaterial color="#d8bc94" metalness={0.82} roughness={0.29} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh geometry={geometry.bridge} material={frameMaterial} />
    </group>
  );
}

function EditorialLighting() {
  return (
    <>
      <hemisphereLight intensity={0.56} args={["#dee9e8", "#243132"]} />
      <directionalLight position={[2, 5, 5]} intensity={2.7} color="#fff0d9" />
      <directionalLight position={[-5, 2, -2]} intensity={2.9} color="#8ff1d7" />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#293235"]} />
        <Lightformer form="rect" intensity={5.2} color="#fff3db" position={[0, 4, 3]} scale={[8, 1.45, 1]} rotation-x={Math.PI / 2.9} />
        <Lightformer form="rect" intensity={2.8} color="#b9f5e4" position={[-4, 1, 4]} scale={[1.5, 6, 1]} rotation-y={Math.PI / 4} />
        <Lightformer form="rect" intensity={3.7} color="#fff3df" position={[5, 1.5, 1]} scale={[1.2, 5, 1]} rotation-y={-Math.PI / 2.4} />
        <Lightformer form="rect" intensity={0.7} color="#94b8d7" position={[0, -3, 5]} scale={[7, .6, 1]} rotation-x={-0.4} />
        <Lightformer form="rect" intensity={3} color="#a7e4cf" position={[0, 3, -5]} scale={[7, 2, 1]} rotation-y={Math.PI} />
      </Environment>
    </>
  );
}

function MovingFrame({ progress, pointerX, pointerY, config, reducedMotion, onReady }: ScrollGlassesSceneProps) {
  const group = useRef<THREE.Group>(null);
  const ready = useRef(false);
  const revealRequest = useRef(0);
  const initialized = useRef(false);
  const onReadyRef = useRef(onReady);
  const { viewport, size, invalidate } = useThree();

  useEffect(() => { onReadyRef.current = onReady; }, [onReady]);
  useEffect(() => () => cancelAnimationFrame(revealRequest.current), []);
  useEffect(() => {
    const subscriptions = [progress, pointerX, pointerY].map((value) => value.on("change", () => invalidate()));
    return () => subscriptions.forEach((unsubscribe) => unsubscribe());
  }, [progress, pointerX, pointerY, invalidate]);
  useEffect(() => { invalidate(); }, [config, reducedMotion, viewport, invalidate]);

  useFrame((_, delta) => {
    const model = group.current;
    if (!model) return;
    const p = THREE.MathUtils.clamp(progress.get(), 0, 1) * (POSES.length - 1);
    const index = Math.min(Math.floor(p), POSES.length - 2);
    const fraction = THREE.MathUtils.clamp((p - index - 0.1) / 0.8, 0, 1);
    const blend = fraction * fraction * (3 - 2 * fraction);
    const a = POSES[index];
    const b = POSES[index + 1];
    const mix = (key: keyof Pose) => THREE.MathUtils.lerp(a[key], b[key], blend);
    const mobile = size.width < 768;
    const x = mobile ? 0 : mix("x") * viewport.width;
    const y = (mobile ? -0.16 : mix("y")) * viewport.height;
    const scale = Math.min(viewport.width * (mobile ? 0.80 : mix("width")) / 3.6, viewport.height * (mobile ? 0.42 : 0.66) / 2.2);
    const rx = reducedMotion ? 0.18 : mix("rx") + pointerY.get() * 0.12;
    const ry = reducedMotion ? -0.29 : mix("ry") * (mobile ? 0.69 : 1) + pointerX.get() * 0.15;
    const rz = reducedMotion ? 0.09 : mix("rz");
    const amount = reducedMotion || !initialized.current ? 1 : 1 - Math.exp(-12 * Math.min(delta, 0.064));
    let remaining = 0;
    const approach = (value: number, target: number) => {
      const next = THREE.MathUtils.lerp(value, target, amount);
      remaining = Math.max(remaining, Math.abs(target - next));
      return next;
    };
    model.position.set(approach(model.position.x, x), approach(model.position.y, y), 0);
    model.rotation.set(approach(model.rotation.x, rx), approach(model.rotation.y, ry), approach(model.rotation.z, rz));
    model.scale.setScalar(approach(model.scale.x, scale));
    initialized.current = true;
    if (remaining > 0.0005) invalidate();
    if (!ready.current) {
      ready.current = true;
      // Let this frame paint before revealing it over the server SVG.
      revealRequest.current = requestAnimationFrame(() => onReadyRef.current?.());
    }
  });

  return <group ref={group}><AcetateFrame config={config} /></group>;
}

function SceneFallback({ onFallback }: Pick<ScrollGlassesSceneProps, "onFallback">) {
  useEffect(() => { onFallback(); }, [onFallback]);
  return null;
}

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

export default function ScrollGlassesScene(props: ScrollGlassesSceneProps) {
  const [contextLost, setContextLost] = useState(false);
  const contextCleanup = useRef<(() => void) | null>(null);
  useEffect(() => () => contextCleanup.current?.(), []);
  const fallback = <SceneFallback onFallback={props.onFallback} />;

  return (
    <div aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <SceneBoundary fallback={fallback}>
        {contextLost ? fallback : (
          <Canvas
            frameloop="demand"
            dpr={[1, 1.75]}
            camera={{ position: [0, 0, 10], fov: 30, near: 0.1, far: 50 }}
            gl={{ alpha: true, antialias: true, powerPreference: "low-power", toneMapping: THREE.ACESFilmicToneMapping }}
            style={{ pointerEvents: "none" }}
            fallback={fallback}
            onCreated={({ gl }) => {
              gl.setClearColor(0x000000, 0);
              const handleLoss = (event: Event) => { event.preventDefault(); setContextLost(true); };
              gl.domElement.addEventListener("webglcontextlost", handleLoss, false);
              contextCleanup.current = () => gl.domElement.removeEventListener("webglcontextlost", handleLoss, false);
            }}
          >
            <EditorialLighting />
            <MovingFrame {...props} />
          </Canvas>
        )}
      </SceneBoundary>
    </div>
  );
}
