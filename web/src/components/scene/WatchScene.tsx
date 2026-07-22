"use client";

import { AdaptiveDpr, OrbitControls, PerformanceMonitor } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Suspense, useState } from "react";
import { useConfiguratorStore } from "@/store/useConfiguratorStore";
import { WatchModel } from "@/components/watch/WatchModel";
import { CameraRig } from "./CameraRig";
import { Effects } from "./Effects";
import { Lighting } from "./Lighting";

export default function WatchScene({ onReady }: { onReady?: () => void }) {
  const setInteracting = useConfiguratorStore((state) => state.setInteracting);
  const setFocusPart = useConfiguratorStore((state) => state.setFocusPart);
  const [effectsEnabled, setEffectsEnabled] = useState(true);

  return (
    <Canvas
      camera={{ position: [0, 0.5, 7.3], fov: 30 }}
      dpr={[1, 2]}
      gl={{ antialias: true }}
      onPointerMissed={() => setFocusPart(null)}
      onCreated={() => onReady?.()}
    >
      <color attach="background" args={["#0a0a0c"]} />
      <PerformanceMonitor
        onDecline={() => setEffectsEnabled(false)}
        onIncline={() => setEffectsEnabled(true)}
      >
        <Suspense fallback={null}>
          <WatchModel />
          <Lighting />
          <Effects enabled={effectsEnabled} />
        </Suspense>
      </PerformanceMonitor>
      <CameraRig />
      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.08}
        enablePan={false}
        minDistance={2.2}
        maxDistance={9}
        minPolarAngle={0.5}
        maxPolarAngle={2.4}
        onStart={() => setInteracting(true)}
        onEnd={() => setInteracting(false)}
      />
      <AdaptiveDpr />
    </Canvas>
  );
}
