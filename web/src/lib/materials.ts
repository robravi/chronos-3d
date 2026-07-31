import type { CaseMaterial, DialColor } from "@/lib/catalog";

/**
 * PBR parameter definitions for every configurable finish.
 * Geometry components own THE meshes; these defs are lerped onto
 * MeshPhysicalMaterial instances at runtime (see useAnimatedMaterial).
 */

export interface MetalDef {
  color: string;
  metalness: number;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  /** Directional highlight stretch — the brushed-metal look. 0 = polished. */
  anisotropy: number;
  envMapIntensity: number;
  /** Forged-carbon uses a generated map instead of a flat color. */
  useCarbonMap?: boolean;
}

export const CASE_MATERIAL_DEFS: Record<CaseMaterial, MetalDef> = {
  steel: {
    color: "#d7d9dc",
    metalness: 1,
    roughness: 0.08,
    clearcoat: 0.6,
    clearcoatRoughness: 0.08,
    anisotropy: 0,
    envMapIntensity: 1.4,
  },
  titanium: {
    color: "#9ba0a6",
    metalness: 1,
    // No anisotropy on the curved case: the anisotropic lobe produces extreme
    // HDR specular spikes at grazing angles that bloom smears into giant orbs.
    // Roughness alone carries the brushed look; flat bracelet links keep theirs.
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 0,
    anisotropy: 0,
    envMapIntensity: 1.0,
  },
  roseGold: {
    color: "#e0a17c",
    metalness: 1,
    roughness: 0.1,
    clearcoat: 0.5,
    clearcoatRoughness: 0.1,
    anisotropy: 0,
    envMapIntensity: 1.5,
  },
  carbon: {
    color: "#c9c9cf",
    metalness: 0.25,
    roughness: 0.32,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
    anisotropy: 0,
    envMapIntensity: 1.0,
    useCarbonMap: true,
  },
};

export interface DialDef {
  /** Sunburst gradient stops (also used flat for matte/opaline). */
  inner: string;
  outer: string;
  sunburst: boolean;
  roughness: number;
  metalness: number;
  /** Contrast color for printed minute track / text. */
  print: string;
}

export const DIAL_DEFS: Record<DialColor, DialDef> = {
  sunburstBlue: {
    inner: "#2d5d9e",
    outer: "#0a1f3d",
    sunburst: true,
    roughness: 0.32,
    metalness: 0.85,
    print: "#e8e4da",
  },
  matteBlack: {
    inner: "#17171a",
    outer: "#0d0d0f",
    sunburst: false,
    roughness: 0.85,
    metalness: 0.1,
    print: "#e8e4da",
  },
  opalineWhite: {
    inner: "#f3f0e8",
    outer: "#ddd8cc",
    sunburst: false,
    roughness: 0.5,
    metalness: 0.05,
    print: "#1a1a1c",
  },
};

/** Markers/hands follow the case metal so the head always reads as one alloy. */
export function accentMetalFor(material: CaseMaterial): MetalDef {
  return material === "roseGold" ? CASE_MATERIAL_DEFS.roseGold : CASE_MATERIAL_DEFS.steel;
}

/** Dark rhodium — what white-dial pieces use so appliques stay legible. */
const DARK_RHODIUM: MetalDef = {
  color: "#33333b",
  metalness: 1,
  roughness: 0.22,
  clearcoat: 0.5,
  clearcoatRoughness: 0.1,
  anisotropy: 0,
  envMapIntensity: 1.2,
};

/**
 * On-dial accents (markers, hands) are dial-aware: polished steel vanishes
 * against opaline white, so light dials get dark rhodium instead. Rose gold
 * keeps its warmth — it carries enough contrast on any dial. A celestial
 * (zodiac) dial is a night sky regardless of dial color, so dark rhodium
 * would vanish — those always take a light metal.
 */
export function dialAccentFor(material: CaseMaterial, dial: DialColor, celestial = false): MetalDef {
  if (material === "roseGold") return CASE_MATERIAL_DEFS.roseGold;
  if (dial === "opalineWhite" && !celestial) return DARK_RHODIUM;
  return CASE_MATERIAL_DEFS.steel;
}
