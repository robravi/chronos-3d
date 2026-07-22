"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { useConfiguratorStore } from "@/store/useConfiguratorStore";

/**
 * One-time interaction hint over the stage: appears after load, retires
 * permanently the moment the user rotates the watch or inspects a part.
 */
export function ControlsHint() {
  const [visible, setVisible] = useState(false);
  const [retired, setRetired] = useState(false);

  useEffect(() => {
    const showTimer = setTimeout(() => setVisible(true), 2200);
    const expireTimer = setTimeout(() => setRetired(true), 11000);

    const unsubscribe = useConfiguratorStore.subscribe(
      (state) => state.interacting || state.focusPart !== null,
      (engaged) => {
        if (engaged) setRetired(true);
      },
    );
    return () => {
      clearTimeout(showTimer);
      clearTimeout(expireTimer);
      unsubscribe();
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && !retired && (
        /* Top-center, clear of the oversized model name at the stage's foot.
           Centering lives on this wrapper — Motion owns the child's transform. */
        <div className="pointer-events-none absolute inset-x-0 top-20 z-10 flex justify-center md:top-8">
          <motion.p
            className="whitespace-nowrap rounded-full border border-white/10 bg-black/45 px-5
                       py-2 text-[11px] tracking-[0.14em] text-ivory/70 backdrop-blur-md"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.5 } }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <span className="md:hidden">
              Drag to rotate&ensp;·&ensp;Pinch to zoom&ensp;·&ensp;Tap a component
            </span>
            <span className="hidden md:inline">
              Drag to rotate&ensp;·&ensp;Scroll to zoom&ensp;·&ensp;Click a component to inspect
            </span>
          </motion.p>
        </div>
      )}
    </AnimatePresence>
  );
}
