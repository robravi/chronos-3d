import type { FocusPart } from "@/store/useConfiguratorStore";

export interface CameraTarget {
  position: [number, number, number];
  lookAt: [number, number, number];
}

/**
 * Cinematic viewpoints per part (world space; watch head at origin, dial
 * facing +Z). The responsive framing offset shifts both vectors so the
 * subject stays in the space the UI leaves free.
 */
export const CAMERA_TARGETS: Record<Exclude<FocusPart, null> | "default", CameraTarget> = {
  default: { position: [0, 0.5, 7.3], lookAt: [0, 0, 0] },
  dial: { position: [0.35, 0.25, 3.1], lookAt: [0, 0.1, 0] },
  bezel: { position: [1.4, 2.1, 3.2], lookAt: [0, 0.05, 0] },
  case: { position: [3.4, 0.6, 2.4], lookAt: [0.15, 0, 0] },
  strap: { position: [0.4, -1.9, 4.4], lookAt: [0, -1.35, -0.2] },
};
