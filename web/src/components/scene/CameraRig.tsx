"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { easing } from "maath";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { CAMERA_TARGETS } from "@/lib/cameraTargets";
import { useConfiguratorStore } from "@/store/useConfiguratorStore";

const GLIDE = 0.6;

/**
 * Glides the camera to the selected part's viewpoint with critically-damped
 * springs. The rig only steers while a move is in flight — the moment the
 * user grabs the controls, it lets go. (The stage wrapper owns framing, so
 * targets need no responsive offsets.)
 */
export function CameraRig() {
  const camera = useThree((state) => state.camera);
  const controls = useThree((state) => state.controls) as unknown as {
    target: THREE.Vector3;
    update: () => void;
  } | null;

  const focusPart = useConfiguratorStore((state) => state.focusPart);
  const interacting = useConfiguratorStore((state) => state.interacting);
  const viewResetNonce = useConfiguratorStore((state) => state.viewResetNonce);

  const destination = useRef({
    position: new THREE.Vector3(),
    lookAt: new THREE.Vector3(),
    active: false,
  });

  // viewResetNonce re-arms the glide home even when focusPart is already null
  // (the user orbited manually and hit Reset View).
  useEffect(() => {
    const target = CAMERA_TARGETS[focusPart ?? "default"];
    destination.current.position.set(...target.position);
    destination.current.lookAt.set(...target.lookAt);
    destination.current.active = true;
  }, [focusPart, viewResetNonce]);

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
