"use client";

import { AnimatePresence, motion } from "motion/react";
import dynamic from "next/dynamic";
import { useState } from "react";
import { ControlsHint } from "@/components/ui/ControlsHint";
import { ConfigUrlSync } from "@/store/ConfigUrlSync";
import { useConfiguratorStore } from "@/store/useConfiguratorStore";

/**
 * The R3F canvas is client-only (WebGL). The page shell around it stays
 * server-rendered for SEO; this boundary is where the 3D world hydrates in,
 * behind a branded veil that lifts once the GL context is live.
 *
 * This wrapper also owns cursor direction for the stage: an open hand
 * invites rotation, a closed hand confirms it, and parts raise a pointer
 * (set on the canvas element itself from inside the scene).
 */
const WatchScene = dynamic(() => import("./WatchScene"), { ssr: false });

export function SceneCanvas({ hideHint = false }: { hideHint?: boolean }) {
  const [ready, setReady] = useState(false);
  const interacting = useConfiguratorStore((state) => state.interacting);

  return (
    <div
      className={`relative h-full w-full ${interacting ? "cursor-grabbing" : "cursor-grab"}`}
    >
      <ConfigUrlSync />
      <WatchScene onReady={() => setTimeout(() => setReady(true), 350)} />
      {ready && !hideHint && <ControlsHint />}

      <AnimatePresence>
        {!ready && (
          <motion.div
            className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4
                       bg-[#060607]"
            exit={{ opacity: 0, transition: { duration: 0.9, ease: "easeInOut" } }}
          >
            <p className="font-serif text-xl tracking-[0.42em] text-ivory">CHRONOS</p>
            <motion.div
              className="h-px w-24 bg-gold/70"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 1.4, ease: "easeInOut", repeat: Infinity, repeatType: "mirror" }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
