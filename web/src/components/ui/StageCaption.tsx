"use client";

import { CATALOG } from "@/lib/catalog";
import { useConfiguratorStore } from "@/store/useConfiguratorStore";

/** The spec line under the stage — reads like a boutique placard. */
export function StageCaption() {
  const config = useConfiguratorStore((state) => state.config);

  const parts = [
    CATALOG.caseMaterial[config.caseMaterial].label,
    CATALOG.dialColor[config.dialColor].label,
    CATALOG.strapType[config.strapType].label,
  ];

  return (
    <p className="hidden text-[11px] uppercase tracking-[0.26em] text-ivory/50 md:block">
      {parts.join("  ·  ")}
    </p>
  );
}
