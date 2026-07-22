"use client";

import { RoundedBox } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";
import type { CaseMaterial } from "@/lib/catalog";
import { CASE_MATERIAL_DEFS } from "@/lib/materials";
import { useAnimatedMaterial } from "./useAnimatedMaterial";

interface CaseProps {
  material: CaseMaterial;
  onSelect?: () => void;
}

/** Case band + back (lathe), four lugs, crown. Local space: +Y = dial normal. */
export function Case({ material, onSelect }: CaseProps) {
  const metal = useAnimatedMaterial(CASE_MATERIAL_DEFS[material]);

  const caseGeometry = useMemo(() => {
    const profile = [
      new THREE.Vector2(0.0, -0.3),
      new THREE.Vector2(0.55, -0.3),
      new THREE.Vector2(0.8, -0.26),
      new THREE.Vector2(0.97, -0.12),
      new THREE.Vector2(1.0, 0.02),
      new THREE.Vector2(0.97, 0.14),
      new THREE.Vector2(0.86, 0.19),
      new THREE.Vector2(0.76, 0.2),
    ];
    return new THREE.LatheGeometry(profile, 96);
  }, []);

  return (
    <group
      onClick={(event) => {
        event.stopPropagation();
        onSelect?.();
      }}
    >
      <mesh geometry={caseGeometry} material={metal} />

      {/* Lugs — tilted toward the strap on each side. */}
      {([1, -1] as const).map((sideZ) =>
        ([1, -1] as const).map((sideX) => (
          <RoundedBox
            key={`${sideZ}${sideX}`}
            args={[0.24, 0.26, 0.72]}
            radius={0.06}
            position={[sideX * 0.55, -0.06, sideZ * 0.78]}
            rotation={[sideZ * 0.2, 0, 0]}
            material={metal}
          />
        )),
      )}

      {/* Crown at 3 o'clock. */}
      <group position={[1.06, 0.02, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <mesh material={metal}>
          <cylinderGeometry args={[0.11, 0.11, 0.15, 32]} />
        </mesh>
        {[-0.045, 0, 0.045].map((offset) => (
          <mesh key={offset} position={[0, offset, 0]} rotation={[Math.PI / 2, 0, 0]} material={metal}>
            <torusGeometry args={[0.11, 0.012, 12, 40]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
