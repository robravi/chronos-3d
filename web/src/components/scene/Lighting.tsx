"use client";

import { ContactShadows, Environment, Lightformer } from "@react-three/drei";

/**
 * Jewelry-studio rig. The long thin Lightformer strips are what draw the
 * elongated white streaks across polished metal — the signature of luxury
 * watch photography. Rendered once into a static environment map.
 */
export function Lighting() {
  return (
    <>
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#050506"]} />
        {/* Main overhead softbox. */}
        <Lightformer
          form="rect"
          intensity={4}
          position={[0, 4, 3]}
          scale={[7, 2.2, 1]}
          target={[0, 0, 0]}
        />
        {/* Vertical strips left/right — streaks down the case flanks and bracelet. */}
        <Lightformer
          form="rect"
          intensity={2.6}
          position={[-5, 1, 1.5]}
          scale={[1.1, 7, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.6}
          position={[5, 1, 1.5]}
          scale={[1.1, 7, 1]}
          target={[0, 0, 0]}
        />
        {/* Back-top rim streak. */}
        <Lightformer
          form="rect"
          intensity={1.8}
          position={[0, 5, -5]}
          scale={[9, 1.4, 1]}
          target={[0, 0, 0]}
        />
        {/* Broad front fill behind the camera — without it, face-on polished
            surfaces mirror pure black and the head reads as a silhouette. */}
        <Lightformer
          form="circle"
          intensity={0.55}
          position={[0, 2, 9]}
          scale={14}
          target={[0, 0, 0]}
        />
        {/* Warm bounce, low-left — keeps rose gold and leather alive. */}
        <Lightformer
          form="circle"
          intensity={1.1}
          color="#ffe3c0"
          position={[-3.5, -2.5, 3.5]}
          scale={2.4}
          target={[0, 0, 0]}
        />
      </Environment>

      {/* Key + cool rim for edge separation from the dark backdrop. */}
      <spotLight position={[6, 7, 7]} angle={0.35} penumbra={1} intensity={260} decay={2} />
      <spotLight
        position={[-7, 4, -6]}
        angle={0.4}
        penumbra={1}
        intensity={220}
        decay={2}
        color="#cfe0ff"
      />
      <ambientLight intensity={0.12} />

      <ContactShadows
        position={[0, -3.05, 0]}
        scale={12}
        blur={2.6}
        opacity={0.5}
        far={3.4}
        resolution={512}
      />
    </>
  );
}
