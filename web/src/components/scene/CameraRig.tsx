"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { easing } from "maath";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { CAMERA_TARGETS } from "@/lib/cameraTargets";
import { useConfiguratorStore } from "@/store/useConfiguratorStore";

interface CameraRigProps {
  /** Responsive framing shift (desktop panel right / mobile sheet bottom). */
  offset: [number, number, number];
}

const GLIDE = 0.6;

/**
 * Glides the camera to the selected part's viewpoint with critically-damped
 * springs. The rig only steers while a move is in flight — the moment the
 * user grabs the controls, it lets go.
 */
export function CameraRig({ offset }: CameraRigProps) {
  const camera = useThree((state) => state.camera);
  const controls = useThree((state) => state.controls) as unknown as {
    target: THREE.Vector3;
    update: () => void;
  } | null;

  const focusPart = useConfiguratorStore((state) => state.focusPart);
  const interacting = useConfiguratorStore((state) => state.interacting);

  const destination = useRef({
    position: new THREE.Vector3(),
    lookAt: new THREE.Vector3(),
    active: false,
  });

  useEffect(() => {
    const target = CAMERA_TARGETS[focusPart ?? "default"];
    destination.current.position.set(...target.position).add(new THREE.Vector3(...offset));
    destination.current.lookAt.set(...target.lookAt).add(new THREE.Vector3(...offset));
    destination.current.active = true;
  }, [focusPart, offset]);

  useEffect(() => {
    // User grabbed the controls — abort any in-flight glide.
    if (interacting) destination.current.active = false;
  }, [interacting]);

  useFrame((_, delta) => {
    const dest = destination.current;
    if (!dest.active || !controls) return;

    easing.damp3(camera.position, dest.position, GLIDE, delta);
    easing.damp3(controls.target, dest.lookAt, GLIDE, delta);
    controls.update();

    if (
      camera.position.distanceToSquared(dest.position) < 1e-6 &&
      controls.target.distanceToSquared(dest.lookAt) < 1e-6
    ) {
      dest.active = false;
    }
  });

  return null;
}
