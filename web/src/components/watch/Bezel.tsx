"use client";

import { useMemo } from "react";
import * as THREE from "three";
import type { BezelType, CaseMaterial } from "@/lib/catalog";
import { CASE_MATERIAL_DEFS } from "@/lib/materials";
import { tachymeterTexture } from "@/lib/textures";
import { useAnimatedMaterial } from "./useAnimatedMaterial";

interface BezelProps {
  type: BezelType;
  caseMaterial: CaseMaterial;
  onSelect?: () => void;
}

const FLUTE_COUNT = 96;

export function Bezel({ type, caseMaterial, onSelect }: BezelProps) {
  const metal = useAnimatedMaterial(CASE_MATERIAL_DEFS[caseMaterial]);

  const ringGeometry = useMemo(() => {
    const profile = [
      new THREE.Vector2(0.72, 0.0),
      new THREE.Vector2(1.0, 0.0),
      new THREE.Vector2(0.98, 0.07),
      new THREE.Vector2(0.88, 0.115),
      new THREE.Vector2(0.74, 0.12),
      new THREE.Vector2(0.72, 0.1),
    ];
    return new THREE.LatheGeometry(profile, 96);
  }, []);

  const fluteGeometry = useMemo(() => new THREE.BoxGeometry(0.062, 0.04, 0.13), []);

  const fluteAngles = useMemo(
    () =>
      type === "fluted"
        ? Array.from({ length: FLUTE_COUNT }, (_, index) => (index / FLUTE_COUNT) * Math.PI * 2)
        : [],
    [type],
  );

  return (
    <group
      position={[0, 0.2, 0]}
      onClick={(event) => {
        event.stopPropagation();
        onSelect?.();
      }}
    >
      <mesh geometry={ringGeometry} material={metal} />

      {/* Fluted: tightly packed facets lying on the bezel slope, spun ±45°
          alternately so adjacent facets mirror different light strips — the
          alternating sparkle of real fluting. */}
      {fluteAngles.map((angle, index) => (
        <group key={angle} rotation={[0, angle, 0]}>
          <mesh
            geometry={fluteGeometry}
            material={metal}
            position={[0, 0.08, 0.86]}
            rotation={[-1.05, 0, (index % 2 === 0 ? 1 : -1) * (Math.PI / 4)]}
          />
        </group>
      ))}

      {/* Tachymeter: printed scale insert on the flat top. */}
      {type === "tachymeter" && (
        <mesh position={[0, 0.121, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.74, 0.98, 96]} />
          <meshStandardMaterial map={tachymeterTexture()} roughness={0.45} metalness={0.2} />
        </mesh>
      )}
    </group>
  );
}
