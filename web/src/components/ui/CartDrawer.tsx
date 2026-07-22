"use client";

import { AnimatePresence, motion } from "motion/react";
import { BASE_PRICE, CATALOG, computePrice, type WatchConfig } from "@/lib/catalog";
import { useConfiguratorStore } from "@/store/useConfiguratorStore";

const formatUsd = (value: number) =>
  value.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

const LINE_ITEMS: { key: keyof WatchConfig; label: string }[] = [
  { key: "caseMaterial", label: "Case" },
  { key: "bezelType", label: "Bezel" },
  { key: "dialColor", label: "Dial" },
  { key: "markerStyle", label: "Markers" },
  { key: "strapType", label: "Strap" },
  { key: "strapColor", label: "Strap Color" },
];

/**
 * Order summary slide-over. The .NET API wires in here (authoritative quote +
 * add-to-cart mutation); until then the client catalog prices the summary.
 */
export function CartDrawer() {
  const config = useConfiguratorStore((state) => state.config);
  const cartOpen = useConfiguratorStore((state) => state.cartOpen);
  const setCartOpen = useConfiguratorStore((state) => state.setCartOpen);

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.button
            type="button"
            aria-label="Close order summary"
            className="fixed inset-0 z-40 bg-black/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
          />
          <motion.div
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col
                       border-l border-gold/20 bg-[#0d0d10] px-7 py-6"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl tracking-[0.24em] text-ivory">YOUR CHRONOS</h2>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="rounded-full border border-white/15 px-3 py-1 text-xs text-ivory/60
                           transition-colors hover:border-white/40 hover:text-ivory"
              >
                Close
              </button>
            </div>

            <div className="mt-6 flex-1 overflow-y-auto">
              <div className="flex justify-between border-b border-white/8 py-3 text-sm">
                <span className="text-ivory/60">Chronos Calibre One</span>
                <span className="tabular-nums text-ivory/85">{formatUsd(BASE_PRICE)}</span>
              </div>
              {LINE_ITEMS.map(({ key, label }) => {
                const option = (CATALOG[key] as Record<string, { label: string; price: number }>)[
                  config[key]
                ];
                return (
                  <div key={key} className="flex justify-between border-b border-white/8 py-3 text-sm">
                    <span className="text-ivory/60">
                      {label}
                      <span className="ml-2 text-ivory/85">{option.label}</span>
                    </span>
                    <span className="tabular-nums text-ivory/85">
                      {option.price > 0 ? formatUsd(option.price) : "—"}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-gold/25 pt-4">
              <div className="flex items-baseline justify-between">
                <span className="text-[11px] uppercase tracking-[0.24em] text-ivory/40">Total</span>
                <span className="font-serif text-2xl tabular-nums text-ivory">
                  {formatUsd(computePrice(config))}
                </span>
              </div>
              <button
                type="button"
                className="mt-4 w-full rounded-full bg-gold py-3 text-xs font-semibold uppercase
                           tracking-[0.2em] text-[#0d0d10] transition-opacity hover:opacity-90"
              >
                Reserve This Configuration
              </button>
              <p className="mt-3 text-center text-[10px] text-ivory/35">
                Pricing verified at checkout · Handmade to order
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
