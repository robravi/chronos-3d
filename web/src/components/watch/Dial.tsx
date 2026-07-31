"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three-stdlib";
import type { CaseMaterial, DialColor, MarkerStyle, ZodiacSign } from "@/lib/catalog";
import { dialAccentFor, DIAL_DEFS } from "@/lib/materials";
import { dialTexture, radialAnisotropyMap } from "@/lib/textures";
import { useAnimatedMaterial } from "./useAnimatedMaterial";

interface DialProps {
  color: DialColor;
  markerStyle: MarkerStyle;
  caseMaterial: CaseMaterial;
  zodiacSign: ZodiacSign;
  onSelect?: () => void;
}

/** Watchmaker's convention: IIII, not IV. */
const ROMAN = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
const MARKER_RADIUS = 0.54;
const MARKER_Y = 0.2;

export function Dial({ color, markerStyle, caseMaterial, zodiacSign, onSelect }: DialProps) {
  const def = DIAL_DEFS[color];
  const celestial = zodiacSign !== "none";
  const accent = useAnimatedMaterial(dialAccentFor(caseMaterial, color, celestial));

  const batonGeometry = useMemo(() => new RoundedBoxGeometry(0.05, 0.02, 0.16, 2, 0.008), []);
  const barGeometry = useMemo(() => new RoundedBoxGeometry(0.024, 0.02, 0.15, 2, 0.007), []);

  return (
    <group
      onClick={(event) => {
        event.stopPropagation();
        onSelect?.();
      }}
    >
      {/* Face. Sunburst dials get a radial anisotropy map so the highlight
          sweeps around the dial as the camera orbits. The zodiac star chart is
          baked into the face texture — printed on the dial, not layered above,
          so it reads correctly through the crystal's transmission pass. */}
      <mesh position={[0, 0.18, 0]} rotation={[0, Math.PI / 2, 0]}>
        <cylinderGeometry args={[0.7, 0.7, 0.02, 96]} />
        <meshPhysicalMaterial
          key={`${color}:${zodiacSign}`}
          map={dialTexture(color, def, zodiacSign)}
          roughness={celestial ? 0.5 : def.roughness}
          metalness={celestial ? 0.3 : def.metalness}
          anisotropy={def.sunburst ? 1 : 0}
          anisotropyMap={def.sunburst ? radialAnisotropyMap() : null}
          envMapIntensity={celestial ? 0.85 : def.sunburst ? 1.1 : 0.6}
        />
      </mesh>

      {/* Hour markers. */}
      {markerStyle === "applied"
        ? Array.from({ length: 12 }, (_, hour) => {
            const angle = (hour / 12) * Math.PI * 2;
            return (
              <group key={hour} rotation={[0, -angle, 0]}>
                {(hour === 0 ? [-0.035, 0.035] : [0]).map((offset) => (
                  <mesh
                    key={offset}
                    geometry={batonGeometry}
                    material={accent}
                    position={[offset, MARKER_Y, -MARKER_RADIUS]}
                  />
                ))}
              </group>
            );
          })
        : ROMAN.map((numeral, hour) => {
            const angle = (hour / 12) * Math.PI * 2;
            return (
              <group key={numeral} rotation={[0, -angle, 0]}>
                <RomanNumeral
                  numeral={numeral}
                  material={accent}
                  barGeometry={barGeometry}
                  position={[0, MARKER_Y, -MARKER_RADIUS]}
                />
              </group>
            );
          })}
    </group>
  );
}

/**
 * Roman numerals assembled from metal bars — I is a bar, V and X are angled
 * pairs. Fully procedural: no font assets, and the markers are real PBR metal.
 */
function RomanNumeral({
  numeral,
  material,
  barGeometry,
  position,
}: {
  numeral: string;
  material: THREE.Material;
  barGeometry: THREE.BufferGeometry;
  position: [number, number, number];
}) {
  const CHAR_WIDTH: Record<string, number> = { I: 0.05, V: 0.105, X: 0.105 };
  const chars = numeral.split("");
  const totalWidth = chars.reduce((sum, char) => sum + CHAR_WIDTH[char], 0);

  // Pure layout pre-pass: center of each glyph along the numeral's width.
  const placed = chars.reduce<{ char: string; x: number }[]>((acc, char) => {
    const cursor = acc.length
      ? acc[acc.length - 1].x + CHAR_WIDTH[acc[acc.length - 1].char] / 2
      : -totalWidth / 2;
    acc.push({ char, x: cursor + CHAR_WIDTH[char] / 2 });
    return acc;
  }, []);

  return (
    <group position={position} scale={0.82}>
      {placed.map(({ char, x }, index) => {
        return (
          <group key={index} position={[x, 0, 0]}>
            {char === "I" && <mesh geometry={barGeometry} material={material} />}
            {/* V: bars converge at the glyph bottom (+Z). X: bars cross at center. */}
            {(char === "V" || char === "X") && (
              <>
                <mesh
                  geometry={barGeometry}
                  material={material}
                  position={[char === "V" ? -0.026 : 0, 0, 0]}
                  rotation={[0, char === "V" ? 0.3 : 0.52, 0]}
                />
                <mesh
                  geometry={barGeometry}
                  material={material}
                  position={[char === "V" ? 0.026 : 0, 0.001, 0]}
                  rotation={[0, char === "V" ? -0.3 : -0.52, 0]}
                />
              </>
            )}
          </group>
        );
      })}
    </group>
  );
}
