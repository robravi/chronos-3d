"use client";

import { animate, useMotionValue, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { computePrice } from "@/lib/catalog";
import { useConfiguratorStore } from "@/store/useConfiguratorStore";

const formatUsd = (value: number) =>
  value.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

/** Total with a spring count-up on every configuration change. */
export function PriceBar() {
  const price = useConfiguratorStore((state) => computePrice(state.config));
  const setCartOpen = useConfiguratorStore((state) => state.setCartOpen);

  const motionValue = useMotionValue(price);
  const [display, setDisplay] = useState(price);
  const isFirstRender = useRef(true);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (reducedMotion) {
      motionValue.set(price);
      return;
    }
    const controls = animate(motionValue, price, {
      duration: 0.6,
      ease: "easeOut",
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [price, motionValue, reducedMotion]);

  return (
    <div className="border-t border-gold/20 bg-[#0d0d10] px-7 py-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.24em] text-ivory/40">Total</p>
          <p className="font-serif text-2xl tabular-nums text-ivory">
            {formatUsd(reducedMotion ? price : display)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="rounded-full border border-gold/60 bg-gold/10 px-6 py-2.5 text-xs
                     font-medium uppercase tracking-[0.18em] text-gold transition-colors
                     duration-200 hover:bg-gold hover:text-[#0d0d10]"
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
}
