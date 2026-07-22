"use client";

import { useConfiguratorStore } from "@/store/useConfiguratorStore";
import { Bezel } from "./Bezel";
import { Case } from "./Case";
import { Crystal } from "./Crystal";
import { Dial } from "./Dial";
import { Hands } from "./Hands";
import { Strap } from "./Strap";

/**
 * The full timepiece. Built in "dial-up" local space (+Y = dial normal),
 * rotated to face the camera with a slight backward lean.
 *
 * This component is the swap point for a future .glb model: a WatchModelGLB
 * implementing the same part/material contract can replace the procedural
 * parts without touching the store or UI.
 */
export function WatchModel() {
  const config = useConfiguratorStore((state) => state.config);
  const setFocusPart = useConfiguratorStore((state) => state.setFocusPart);

  return (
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
        onSelect={() => setFocusPart("dial")}
      />
      <Hands caseMaterial={config.caseMaterial} />
      <Crystal />
      <Strap
        type={config.strapType}
        color={config.strapColor}
        caseMaterial={config.caseMaterial}
        onSelect={() => setFocusPart("strap")}
      />
    </group>
  );
}
