"use client";

import { useFrame } from "@react-three/fiber";
import { easing } from "maath";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { MetalDef } from "@/lib/materials";
import { forgedCarbonTexture } from "@/lib/textures";

const LERP_TIME = 0.22;

/**
 * Returns a MeshPhysicalMaterial that is smoothly damped toward the target
 * finish every frame — option swaps glide instead of popping. Share the
 * returned instance across every mesh of the same part (`material={m}`).
 */
export function useAnimatedMaterial(target: MetalDef): THREE.MeshPhysicalMaterial {
  const material = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial();
    m.color.set(target.color);
    m.metalness = target.metalness;
    m.roughness = target.roughness;
    m.clearcoat = target.clearcoat;
    m.clearcoatRoughness = target.clearcoatRoughness;
    m.anisotropy = target.anisotropy;
    m.envMapIntensity = target.envMapIntensity;
    return m;
    // Initialize from the mount-time target only; later changes animate below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => material.dispose(), [material]);

  // Texture maps can't be lerped — swap instantly, colors carry the transition.
  useEffect(() => {
    const map = target.useCarbonMap ? forgedCarbonTexture() : null;
    if (material.map !== map) {
      material.map = map;
      material.needsUpdate = true;
    }
  }, [material, target]);

  useFrame((_, delta) => {
    easing.dampC(material.color, target.color, LERP_TIME, delta);
    easing.damp(material, "metalness", target.metalness, LERP_TIME, delta);
    easing.damp(material, "roughness", target.roughness, LERP_TIME, delta);
    easing.damp(material, "clearcoat", target.clearcoat, LERP_TIME, delta);
    easing.damp(material, "clearcoatRoughness", target.clearcoatRoughness, LERP_TIME, delta);
    easing.damp(material, "anisotropy", target.anisotropy, LERP_TIME, delta);
    easing.damp(material, "envMapIntensity", target.envMapIntensity, LERP_TIME, delta);
  });

  return material;
}
