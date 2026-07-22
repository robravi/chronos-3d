"use client";

import { AnimatePresence, motion } from "motion/react";
import { useConfiguratorStore } from "@/store/useConfiguratorStore";

/**
 * Appears once the camera leaves the default framing — the way back that
 * every serious configurator offers.
 */
export function ResetViewButton() {
  const cameraDirty = useConfiguratorStore((state) => state.cameraDirty);
  const resetView = useConfiguratorStore((state) => state.resetView);

  return (
    <AnimatePresence>
      {cameraDirty && (
        <motion.button
          type="button"
          onClick={resetView}
          className="pointer-events-auto rounded-full border border-white/15 bg-black/40 px-4
                     py-2 text-[11px] uppercase tracking-[0.18em] text-ivory/70 backdrop-blur-md
                     transition-colors duration-200 hover:border-gold/50 hover:text-gold"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, transition: { duration: 0.3 } }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        >
          ⟲&ensp;Reset View
        </motion.button>
      )}
    </AnimatePresence>
  );
}
