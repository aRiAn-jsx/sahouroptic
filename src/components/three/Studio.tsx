"use client";

import { Environment, Lightformer } from "@react-three/drei";

/**
 * Self-contained studio lighting: no HDR downloads, so it works offline and
 * behind restrictive networks. Coloured strips give the chromatic, lens-like
 * reflections that run through the whole brand.
 */
export function Studio({
  warm = false,
  light = 0,
}: {
  warm?: boolean;
  light?: number;
}) {
  return (
    <>
      <ambientLight intensity={0.48} />
      <directionalLight
        position={[3, 4, 5]}
        intensity={1.8}
        color={["#fffef7", "#ffcc94", "#cadfff"][light]}
      />
      <directionalLight
        position={[-4, -2, -3]}
        intensity={0.6}
        color="#e4ead2"
      />
      <Environment resolution={256} frames={1}>
        <color
          attach="background"
          args={[["#39413b", "#573629", "#243459"][light]]}
        />
        <Lightformer
          form="rect"
          intensity={3.5}
          color={["#ffffff", "#ffd7a3", "#b8dcff"][light]}
          position={[0, 4, 3]}
          scale={[8, 1.4, 1]}
          rotation-x={Math.PI / 2.4}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          position={[-5, 0.5, 1]}
          scale={[6, 0.6, 1]}
          rotation-y={Math.PI / 2}
          color={warm ? "#ffcf8a" : "#eef3dc"}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          position={[5, -0.5, 1]}
          scale={[6, 0.6, 1]}
          rotation-y={-Math.PI / 2}
          color="#ffffff"
        />
        <Lightformer
          form="circle"
          intensity={4}
          position={[2, 2, 6]}
          scale={1.6}
        />
        <Lightformer
          form="ring"
          intensity={1.6}
          position={[-2, -3, 4]}
          scale={2.5}
          color="#d9e2b8"
        />
        <Lightformer
          form="rect"
          intensity={1}
          position={[0, -4, 0]}
          scale={[10, 10, 1]}
          rotation-x={-Math.PI / 2}
          color="#3a3f2c"
        />
      </Environment>
    </>
  );
}
