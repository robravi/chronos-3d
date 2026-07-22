"use client";

import { useMemo } from "react";
import * as THREE from "three";

const RIM_RADIUS = 0.74;
const DOME_RADIUS = 2.2;

/** Domed sapphire crystal (transmissive) + dark rehaut ring under it. */
export function Crystal() {
  const thetaLength = useMemo(() => Math.asin(RIM_RADIUS / DOME_RADIUS), []);
  const domeCenterY = 0.3 - DOME_RADIUS * Math.cos(thetaLength);

  return (
    <group>
      {/* Rehaut (inner flange between dial edge and crystal). */}
      <mesh position={[0, 0.245, 0]}>
        <cylinderGeometry args={[0.71, 0.705, 0.11, 96, 1, true]} />
        <meshStandardMaterial color="#232327" metalness={0.8} roughness={0.5} side={THREE.DoubleSide} />
      </mesh>

      {/* Crystal side wall. */}
      <mesh position={[0, 0.27, 0]}>
        <cylinderGeometry args={[RIM_RADIUS, RIM_RADIUS, 0.06, 96, 1, true]} />
        <CrystalMaterial />
      </mesh>

      {/* Dome. */}
      <mesh position={[0, domeCenterY, 0]}>
        <sphereGeometry args={[DOME_RADIUS, 96, 24, 0, Math.PI * 2, 0, thetaLength]} />
        <CrystalMaterial />
      </mesh>
    </group>
  );
}

function CrystalMaterial() {
  return (
    <meshPhysicalMaterial
      transmission={1}
      thickness={0.25}
      roughness={0.025}
      ior={1.77}
      clearcoat={1}
      clearcoatRoughness={0.05}
      envMapIntensity={1.3}
      color="#ffffff"
    />
  );
}
