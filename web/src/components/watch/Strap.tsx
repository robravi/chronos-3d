"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three-stdlib";
import type { CaseMaterial, StrapColor, StrapType } from "@/lib/catalog";
import { accentMetalFor, CASE_MATERIAL_DEFS } from "@/lib/materials";
import { alligatorBumpMap, alligatorTexture, natoTexture } from "@/lib/textures";
import { useAnimatedMaterial } from "./useAnimatedMaterial";

interface StrapProps {
  type: StrapType;
  color: StrapColor;
  caseMaterial: CaseMaterial;
  onSelect?: () => void;
}

/** Wrist curves: straps leave the lugs and curl away from the camera (-Y local). */
const TOP_CURVE_POINTS = [
  [0, -0.04, -1.02],
  [0, -0.12, -1.6],
  [0, -0.45, -2.15],
  [0, -0.95, -2.55],
] as const;
const BOTTOM_CURVE_POINTS = [
  [0, -0.04, 1.02],
  [0, -0.12, 1.55],
  [0, -0.42, 2.05],
  [0, -0.9, 2.45],
] as const;

function makeCurve(points: readonly (readonly [number, number, number])[]) {
  return new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
}

export function Strap({ type, color, caseMaterial, onSelect }: StrapProps) {
  return (
    <group
      onClick={(event) => {
        event.stopPropagation();
        onSelect?.();
      }}
    >
      {type === "oyster" && <OysterBracelet caseMaterial={caseMaterial} />}
      {type === "alligator" && (
        <LeatherStrap color={color === "brown" ? "brown" : "black"} caseMaterial={caseMaterial} />
      )}
      {type === "nato" && <NatoStrap color={color} />}
    </group>
  );
}

/* ---------- Oyster bracelet: instranced-style link rows along the curve ---------- */

const ROWS_PER_SIDE = 11;

function OysterBracelet({ caseMaterial }: { caseMaterial: CaseMaterial }) {
  // Two-tone: center links follow the case accent, outer links stay brushed steel.
  const centerMetal = useAnimatedMaterial(accentMetalFor(caseMaterial));
  const outerMetal = useAnimatedMaterial({
    ...CASE_MATERIAL_DEFS.titanium,
    color: "#b9bcc1",
    anisotropy: 0.6,
  });

  const centerGeometry = useMemo(() => new RoundedBoxGeometry(0.32, 0.09, 0.185, 2, 0.025), []);
  const outerGeometry = useMemo(() => new RoundedBoxGeometry(0.25, 0.085, 0.18, 2, 0.02), []);

  const rows = useMemo(() => {
    const result: { position: THREE.Vector3; quaternion: THREE.Quaternion; taper: number }[] = [];
    for (const [points, forward] of [
      [TOP_CURVE_POINTS, new THREE.Vector3(0, 0, -1)],
      [BOTTOM_CURVE_POINTS, new THREE.Vector3(0, 0, 1)],
    ] as const) {
      const curve = makeCurve(points);
      for (let i = 0; i < ROWS_PER_SIDE; i++) {
        const t = (i + 0.5) / ROWS_PER_SIDE;
        const quaternion = new THREE.Quaternion().setFromUnitVectors(
          forward,
          curve.getTangentAt(t).normalize(),
        );
        result.push({
          position: curve.getPointAt(t),
          quaternion,
          taper: 1 - i * 0.022,
        });
      }
    }
    return result;
  }, []);

  return (
    <group>
      {rows.map((row, index) => (
        <group
          key={index}
          position={row.position}
          quaternion={row.quaternion}
          scale={[row.taper, 1, 1]}
        >
          <mesh geometry={centerGeometry} material={centerMetal} />
          <mesh geometry={outerGeometry} material={outerMetal} position={[-0.29, 0, 0]} />
          <mesh geometry={outerGeometry} material={outerMetal} position={[0.29, 0, 0]} />
        </group>
      ))}
    </group>
  );
}

/* ---------- Leather / NATO: cross-sections extruded along the wrist curve ----------
 * For a curve lying in the YZ plane the extrude frames put shape.x along the
 * binormal (world X — strap width) and shape.y along the curve normal
 * (thickness). Verified visually: swapping these collapses the band to a cord.
 */

function bandGeometry(
  curve: THREE.CatmullRomCurve3,
  halfThickness: number,
  halfWidth: number,
  steps = 48,
) {
  const shape = new THREE.Shape();
  const r = halfThickness * 0.8;
  shape.moveTo(-halfWidth + r, -halfThickness);
  shape.lineTo(halfWidth - r, -halfThickness);
  shape.quadraticCurveTo(halfWidth, -halfThickness, halfWidth, -halfThickness + r);
  shape.lineTo(halfWidth, halfThickness - r);
  shape.quadraticCurveTo(halfWidth, halfThickness, halfWidth - r, halfThickness);
  shape.lineTo(-halfWidth + r, halfThickness);
  shape.quadraticCurveTo(-halfWidth, halfThickness, -halfWidth, halfThickness - r);
  shape.lineTo(-halfWidth, -halfThickness + r);
  shape.quadraticCurveTo(-halfWidth, -halfThickness, -halfWidth + r, -halfThickness);
  return new THREE.ExtrudeGeometry(shape, { steps, bevelEnabled: false, extrudePath: curve });
}

function LeatherStrap({
  color,
  caseMaterial,
}: {
  color: "black" | "brown";
  caseMaterial: CaseMaterial;
}) {
  const buckleMetal = useAnimatedMaterial(accentMetalFor(caseMaterial));

  const topGeometry = useMemo(() => bandGeometry(makeCurve(TOP_CURVE_POINTS), 0.042, 0.44), []);
  const bottomGeometry = useMemo(
    () => bandGeometry(makeCurve(BOTTOM_CURVE_POINTS), 0.042, 0.44),
    [],
  );

  const buckle = useMemo(() => {
    const curve = makeCurve(BOTTOM_CURVE_POINTS);
    return {
      position: curve.getPointAt(1),
      quaternion: new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 0, 1),
        curve.getTangentAt(1).normalize(),
      ),
    };
  }, []);

  const leather = (
    <meshPhysicalMaterial
      key={color}
      map={alligatorTexture(color)}
      bumpMap={alligatorBumpMap()}
      bumpScale={1.4}
      roughness={0.55}
      metalness={0}
      clearcoat={0.35}
      clearcoatRoughness={0.35}
    />
  );

  return (
    <group>
      <mesh geometry={topGeometry}>{leather}</mesh>
      <mesh geometry={bottomGeometry}>{leather}</mesh>

      {/* Pin buckle at the end of the lower strap. */}
      <group position={buckle.position} quaternion={buckle.quaternion}>
        {([-0.47, 0.47] as const).map((x) => (
          <mesh key={x} material={buckleMetal} position={[x, 0, 0.06]}>
            <boxGeometry args={[0.05, 0.05, 0.3]} />
          </mesh>
        ))}
        <mesh material={buckleMetal} position={[0, 0, 0.21]}>
          <boxGeometry args={[0.99, 0.05, 0.05]} />
        </mesh>
        <mesh material={buckleMetal} position={[0, 0.02, 0.05]}>
          <boxGeometry args={[0.022, 0.022, 0.3]} />
        </mesh>
      </group>
    </group>
  );
}

/* ---------- NATO: one continuous band threading under the caseback ---------- */

const NATO_CURVE_POINTS = [
  [0, -0.95, -2.55],
  [0, -0.45, -2.15],
  [0, -0.15, -1.35],
  [0, -0.35, -0.5],
  [0, -0.37, 0],
  [0, -0.35, 0.5],
  [0, -0.15, 1.35],
  [0, -0.45, 2.05],
  [0, -0.9, 2.45],
] as const;

function NatoStrap({ color }: { color: StrapColor }) {
  const geometry = useMemo(
    () => bandGeometry(makeCurve(NATO_CURVE_POINTS), 0.022, 0.42, 96),
    [],
  );
  const natoColor = (["black", "olive", "navy", "bond"] as const).includes(
    color as "black" | "olive" | "navy" | "bond",
  )
    ? (color as "black" | "olive" | "navy" | "bond")
    : "black";

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial key={natoColor} map={natoTexture(natoColor)} roughness={0.9} metalness={0} />
    </mesh>
  );
}
