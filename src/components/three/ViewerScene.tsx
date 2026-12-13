"use client";

import { Component, useRef, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Float, PresentationControls } from "@react-three/drei";
import { Glasses } from "./Glasses";
import { Studio } from "./Studio";
import { GlassesSVG } from "../GlassesSVG";
import type { GlassesConfig } from "@/lib/options";

export type ViewAngle = "front" | "side" | "top" | "free";

class SceneBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

const ANGLES: Record<Exclude<ViewAngle, "free">, [number, number, number]> = {
  front: [0.05, 0, 0],
  side: [0.1, -1.25, 0],
  top: [0.95, -0.35, 0],
};

function Model({
  config,
  fold,
  angle,
  spin,
}: {
  config: GlassesConfig;
  fold: number;
  angle: ViewAngle;
  spin: boolean;
}) {
  const ref = useRef<THREE.Group>(null);
  const { viewport } = useThree();
  const scale = Math.min(0.95, viewport.width / 4);
  useFrame((state, dt) => {
    const g = ref.current;
    if (!g) return;
    if (angle === "free") {
      if (spin) g.rotation.y += dt * 0.24;
      g.rotation.x = THREE.MathUtils.damp(g.rotation.x, 0.08, 3, dt);
    } else {
      const [x, y, z] = ANGLES[angle];
      // keep the spin offset bounded so the damp takes the short way round
      g.rotation.y =
        THREE.MathUtils.euclideanModulo(g.rotation.y + Math.PI, Math.PI * 2) -
        Math.PI;
      g.rotation.x = THREE.MathUtils.damp(g.rotation.x, x, 5, dt);
      g.rotation.y = THREE.MathUtils.damp(g.rotation.y, y, 5, dt);
      g.rotation.z = THREE.MathUtils.damp(g.rotation.z, z, 5, dt);
    }
    void state;
  });
  return (
    <group ref={ref} scale={scale * 0.85}>
      {/* pivot around the middle of the temples, not the lens plane */}
      <group position={[0, 0, 0.9]}>
        <Glasses config={config} fold={fold} />
      </group>
    </group>
  );
}

export default function ViewerScene({
  config,
  fold = 0,
  angle = "free",
  spin = true,
  shadow = true,
  zoom = false,
  light = 0,
}: {
  config: GlassesConfig;
  fold?: number;
  angle?: ViewAngle;
  spin?: boolean;
  shadow?: boolean;
  zoom?: boolean;
  light?: number;
}) {
  const reducedMotion = useReducedMotion();
  const fallback = (
    <div
      className="grid size-full place-content-center justify-items-center gap-3 px-5 text-center"
      role="status"
    >
      <GlassesSVG config={config} className="w-full max-w-80" />
      <p className="text-sm font-bold text-iris">پیش‌نمایش دوبعدی</p>
    </div>
  );
  return (
    <SceneBoundary fallback={fallback}>
      <Canvas
        fallback={fallback}
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.25, 5], fov: zoom ? 26 : 32 }}
        gl={{
          alpha: true,
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          preserveDrawingBuffer: true,
        }}
        onCreated={({ gl }) => {
          gl.transmissionResolutionScale = 0.5;
        }}
      >
        <Studio
          key={light + config.finish}
          light={light}
          warm={config.finish === "metal"}
        />
        <PresentationControls
          cursor
          snap
          speed={1.4}
          zoom={1}
          rotation={[0, 0, 0]}
          polar={[-0.5, 0.7]}
          azimuth={[-Infinity, Infinity]}
        >
          <Float
            enabled={!reducedMotion}
            speed={1.4}
            rotationIntensity={0.12}
            floatIntensity={0.25}
          >
            <Model config={config} fold={fold} angle={angle} spin={spin} />
          </Float>
        </PresentationControls>
        {shadow && (
          <ContactShadows
            resolution={128}
            frames={reducedMotion ? 2 : Infinity}
            position={[0, -1, 0]}
            opacity={0.46}
            scale={7}
            blur={2.9}
            far={2.5}
            color="#000"
          />
        )}
      </Canvas>
    </SceneBoundary>
  );
}
