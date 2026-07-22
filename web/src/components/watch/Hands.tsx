"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { CaseMaterial, DialColor } from "@/lib/catalog";
import { dialAccentFor } from "@/lib/materials";
import { useAnimatedMaterial } from "./useAnimatedMaterial";

/** The classic catalogue pose. Seconds hand sweeps live. */
const DISPLAY_HOUR = 10;
const DISPLAY_MINUTE = 8;

function handGeometry(halfWidth: number, length: number, tail: number) {
  const shape = new THREE.Shape();
  shape.moveTo(0, -tail);
  shape.lineTo(halfWidth, 0);
  shape.lineTo(0, length);
  shape.lineTo(-halfWidth, 0);
  shape.closePath();
  return new THREE.ExtrudeGeometry(shape, { depth: 0.014, bevelEnabled: false });
}

export function Hands({
  caseMaterial,
  dialColor,
}: {
  caseMaterial: CaseMaterial;
  dialColor: DialColor;
}) {
  const metal = useAnimatedMaterial(dialAccentFor(caseMaterial, dialColor));
  const secondsRef = useRef<THREE.Group>(null);

  const hourGeometry = useMemo(() => handGeometry(0.034, 0.34, 0.08), []);
  const minuteGeometry = useMemo(() => handGeometry(0.027, 0.52, 0.1), []);

  const hourAngle = ((DISPLAY_HOUR + DISPLAY_MINUTE / 60) / 12) * Math.PI * 2;
  const minuteAngle = (DISPLAY_MINUTE / 60) * Math.PI * 2;

  useFrame((_, delta) => {
    // Mechanical sweep: continuous, not quartz ticks.
    if (secondsRef.current) secondsRef.current.rotation.y -= delta * ((Math.PI * 2) / 60);
  });

  return (
    <group>
      <group rotation={[0, -hourAngle, 0]} position={[0, 0.208, 0]}>
        <mesh geometry={hourGeometry} material={metal} rotation={[-Math.PI / 2, 0, 0]} />
      </group>
      <group rotation={[0, -minuteAngle, 0]} position={[0, 0.224, 0]}>
        <mesh geometry={minuteGeometry} material={metal} rotation={[-Math.PI / 2, 0, 0]} />
      </group>
      <group ref={secondsRef} position={[0, 0.24, 0]}>
        <mesh material={metal} position={[0, 0, -0.2]}>
          <boxGeometry args={[0.012, 0.008, 0.66]} />
        </mesh>
        <mesh material={metal} position={[0, 0, 0.1]}>
          <cylinderGeometry args={[0.032, 0.032, 0.01, 24]} />
        </mesh>
      </group>
      {/* Center cap. */}
      <mesh material={metal} position={[0, 0.225, 0]}>
        <cylinderGeometry args={[0.045, 0.045, 0.05, 32]} />
      </mesh>
    </group>
  );
}
