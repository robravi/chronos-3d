"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { easing } from "maath";
import { animate, useMotionValue } from "motion/react";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useConfiguratorStore } from "@/store/useConfiguratorStore";
import { Bezel } from "./Bezel";
import { Case } from "./Case";
import { Crystal } from "./Crystal";
import { Dial } from "./Dial";
import { Hands } from "./Hands";
import { Strap } from "./Strap";

const IDLE_DELAY_SECONDS = 3;

/** Inline cursor on the canvas element — overrides the wrapper's grab hand. */
function setCanvasCursor(canvas: HTMLCanvasElement, cursor: string) {
  canvas.style.cursor = cursor;
}

/** motion/react's useReducedMotion needs its provider context — inside the
 * R3F renderer we read the media query directly instead. */
function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

/**
 * The full timepiece. Built in "dial-up" local space (+Y = dial normal),
 * rotated to face the camera with a slight backward lean.
 *
 * Motion design uses Framer Motion values as the physics source (read in
 * useFrame — framer-motion-3d is deprecated on React 19/R3F v9):
 * spring entrance on load, a settle pulse on every option change, and a
 * gentle idle float/rotate that yields to user interaction.
 *
 * This component is also the swap point for a future .glb model: a
 * WatchModelGLB implementing the same part/material contract can replace
 * the procedural parts without touching the store or UI.
 */
export function WatchModel() {
  const config = useConfiguratorStore((state) => state.config);
  const setFocusPart = useConfiguratorStore((state) => state.setFocusPart);
  const canvas = useThree((state) => state.gl.domElement);

  const rigRef = useRef<THREE.Group>(null);
  const idleClock = useRef(0);
  const entrance = useMotionValue(0);
  const pulse = useMotionValue(0);
  const isFirstConfig = useRef(true);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) {
      entrance.set(1);
      return;
    }
    const controls = animate(entrance, 1, { duration: 1.8, ease: [0.16, 1, 0.3, 1] });
    return () => controls.stop();
  }, [entrance, reducedMotion]);

  // A drag in progress always shows the closed hand, even over a part.
  useEffect(
    () =>
      useConfiguratorStore.subscribe(
        (state) => state.interacting,
        (interacting) => {
          if (interacting) setCanvasCursor(canvas, "");
        },
      ),
    [canvas],
  );

  // Physical "settle" on every option change — the watch reacts to being modified.
  useEffect(() => {
    if (isFirstConfig.current) {
      isFirstConfig.current = false;
      return;
    }
    if (reducedMotion) return;
    pulse.set(1);
    const controls = animate(pulse, 0, { type: "spring", stiffness: 170, damping: 11 });
    return () => controls.stop();
  }, [config, pulse, reducedMotion]);

  useFrame((state, delta) => {
    const rig = rigRef.current;
    if (!rig) return;

    const { interacting, focusPart } = useConfiguratorStore.getState();
    const settled = entrance.get() >= 0.999;
    const idleAllowed = settled && !interacting && focusPart === null && !reducedMotion;
    idleClock.current = idleAllowed ? idleClock.current + delta : 0;

    const enter = entrance.get();
    const rise = -2.4 * (1 - enter);
    const spin = 0.9 * (1 - enter);

    let idleSpin = 0;
    let idleFloat = 0;
    if (idleClock.current > IDLE_DELAY_SECONDS) {
      const t = state.clock.elapsedTime;
      idleSpin = Math.sin(t * 0.14) * 0.16;
      idleFloat = Math.sin(t * 0.6) * 0.045;
    }

    if (!settled) {
      // Entrance drives directly; damping would lag the choreographed curve.
      rig.position.y = rise;
      rig.rotation.y = spin;
    } else {
      // Idle motion eases in and out so interruptions never snap.
      easing.damp(rig.position, "y", idleFloat, 0.5, delta);
      easing.damp(rig.rotation, "y", idleSpin, 0.7, delta);
    }
    rig.scale.setScalar(1 + pulse.get() * 0.014);
  });

  return (
    <group
      ref={rigRef}
      onPointerOver={() => {
        if (!useConfiguratorStore.getState().interacting) setCanvasCursor(canvas, "pointer");
      }}
      onPointerOut={() => setCanvasCursor(canvas, "")}
    >
      <group rotation={[Math.PI / 2 - 0.12, 0, 0]}>
        <Case material={config.caseMaterial} onSelect={() => setFocusPart("case")} />
        <Bezel
          type={config.bezelType}
          caseMaterial={config.caseMaterial}
          onSelect={() => setFocusPart("bezel")}
        />
        <Dial
          color={config.dialColor}
          markerStyle={config.markerStyle}
          caseMaterial={config.caseMaterial}
          zodiacSign={config.zodiacSign}
          onSelect={() => setFocusPart("dial")}
        />
        <Hands caseMaterial={config.caseMaterial} dialColor={config.dialColor} />
        <Crystal />
        <Strap
          type={config.strapType}
          color={config.strapColor}
          caseMaterial={config.caseMaterial}
          onSelect={() => setFocusPart("strap")}
        />
      </group>
    </group>
  );
}
