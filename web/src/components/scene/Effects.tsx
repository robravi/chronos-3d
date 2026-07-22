"use client";

import { Bloom, EffectComposer, N8AO, Vignette } from "@react-three/postprocessing";

/**
 * Cinematic grade: AO for contact definition, restrained bloom so specular
 * glints sparkle, vignette for the dark-studio falloff.
 * `enabled` is driven by PerformanceMonitor for graceful degradation.
 */
export function Effects({ enabled = true }: { enabled?: boolean }) {
  if (!enabled) return null;
  return (
    <EffectComposer multisampling={4}>
      <N8AO aoRadius={0.5} intensity={2.5} distanceFalloff={0.8} quality="performance" halfRes />
      <Bloom mipmapBlur intensity={0.4} luminanceThreshold={1.1} levels={7} />
      <Vignette offset={0.24} darkness={0.72} />
    </EffectComposer>
  );
}
