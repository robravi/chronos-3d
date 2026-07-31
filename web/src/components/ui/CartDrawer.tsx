"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { apiEnabled } from "@/lib/api";
import { BASE_PRICE, CATALOG, computePrice, type WatchConfig } from "@/lib/catalog";
import { useConfiguratorStore } from "@/store/useConfiguratorStore";
import { useCatalogWarmup, useReserveMutation, useServerQuote } from "@/store/useWatchApi";

const formatUsd = (value: number) =>
  value.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

const LINE_ITEMS: { key: keyof WatchConfig; label: string }[] = [
  { key: "caseMaterial", label: "Case" },
  { key: "bezelType", label: "Bezel" },
  { key: "dialColor", label: "Dial" },
  { key: "markerStyle", label: "Markers" },
  { key: "zodiacSign", label: "Zodiac" },
  { key: "strapType", label: "Strap" },
  { key: "strapColor", label: "Strap Color" },
];

const COMPONENT_LABELS: Record<string, string> = {
  caseMaterial: "Case",
  bezelType: "Bezel",
  dialColor: "Dial",
  markerStyle: "Markers",
  zodiacSign: "Zodiac",
  strapType: "Strap",
  strapColor: "Strap Color",
};

/**
 * Order summary slide-over. With the .NET API configured, totals are
 * server-verified (TanStack Query) and reservation is a real mutation;
 * without it, the client catalog prices everything (demo mode).
 */
export function CartDrawer() {
  const config = useConfiguratorStore((state) => state.config);
  const cartOpen = useConfiguratorStore((state) => state.cartOpen);
  const setCartOpen = useConfiguratorStore((state) => state.setCartOpen);

  useCatalogWarmup();
  const quote = useServerQuote(config, cartOpen);
  const reserve = useReserveMutation();
  const [demoReserved, setDemoReserved] = useState(false);

  const drawerRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<Element | null>(null);

  // Event-based reset: a fresh drawer session never shows a stale confirmation.
  const closeDrawer = () => {
    setCartOpen(false);
    reserve.reset();
    setDemoReserved(false);
    // Hand focus back to whatever opened the drawer.
    if (openerRef.current instanceof HTMLElement) openerRef.current.focus();
  };

  // Dialog keyboard contract: focus moves into the drawer on open, Escape closes.
  useEffect(() => {
    if (!cartOpen) return;
    openerRef.current = document.activeElement;
    drawerRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartOpen]);

  const reserved = reserve.isSuccess || demoReserved;

  const serverLines = quote.data?.lines;
  const total = quote.data?.total ?? computePrice(config);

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
            onClick={closeDrawer}
          />
          <motion.div
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Order summary"
            tabIndex={-1}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col
                       border-l border-gold/20 bg-[#0d0d10] px-7 py-6 outline-none"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl tracking-[0.24em] text-ivory">YOUR CHRONOS</h2>
              <button
                type="button"
                onClick={closeDrawer}
                className="rounded-full border border-white/15 px-3 py-1 text-xs text-ivory/60
                           transition-colors hover:border-white/40 hover:text-ivory"
              >
                Close
              </button>
            </div>

            <div className="mt-6 flex-1 overflow-y-auto">
              <div className="flex justify-between border-b border-white/8 py-3 text-sm">
                <span className="text-ivory/60">Chronos Calibre One</span>
                <span className="tabular-nums text-ivory/85">
                  {formatUsd(quote.data?.basePrice ?? BASE_PRICE)}
                </span>
              </div>

              {serverLines
                ? serverLines.map((line) => (
                    <div
                      key={line.component}
                      className="flex justify-between border-b border-white/8 py-3 text-sm"
                    >
                      <span className="text-ivory/60">
                        {COMPONENT_LABELS[line.component] ?? line.component}
                        <span className="ml-2 text-ivory/85">{line.label}</span>
                      </span>
                      <span className="tabular-nums text-ivory/85">
                        {line.price > 0 ? formatUsd(line.price) : "—"}
                      </span>
                    </div>
                  ))
                : LINE_ITEMS.map(({ key, label }) => {
                    const option = (
                      CATALOG[key] as Record<string, { label: string; price: number }>
                    )[config[key]];
                    return (
                      <div
                        key={key}
                        className="flex justify-between border-b border-white/8 py-3 text-sm"
                      >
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

              {reserved && (
                <div className="mt-5 rounded-xl border border-gold/40 bg-gold/5 p-4">
                  <p className="font-serif text-lg text-gold">Reserved</p>
                  <p className="mt-1 text-sm text-ivory/80">
                    Order{" "}
                    <span className="tabular-nums text-ivory">
                      {reserve.data?.orderId ?? "CHR-DEMO"}
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-ivory/50">
                    {reserve.data
                      ? `Held for 48 hours · Total ${formatUsd(reserve.data.quote.total)}`
                      : "Demo reservation — no API connected"}
                  </p>
                </div>
              )}
              {reserve.isError && (
                <p className="mt-4 text-xs text-red-400/90">
                  Reservation failed: {(reserve.error as Error).message}
                </p>
              )}
            </div>

            <div className="border-t border-gold/25 pt-4">
              <div className="flex items-baseline justify-between">
                <span className="text-[11px] uppercase tracking-[0.24em] text-ivory/40">
                  Total
                  {apiEnabled && (
                    <span className="ml-2 normal-case tracking-normal text-gold/70">
                      {quote.data ? "· server-verified" : quote.isFetching ? "· verifying…" : ""}
                    </span>
                  )}
                </span>
                <span className="font-serif text-2xl tabular-nums text-ivory">
                  {formatUsd(total)}
                </span>
              </div>
              <button
                type="button"
                disabled={reserve.isPending || reserved}
                onClick={() => (apiEnabled ? reserve.mutate(config) : setDemoReserved(true))}
                className="mt-4 w-full rounded-full bg-gold py-3 text-xs font-semibold uppercase
                           tracking-[0.2em] text-[#0d0d10] transition-opacity hover:opacity-90
                           disabled:cursor-default disabled:opacity-60"
              >
                {reserve.isPending
                  ? "Reserving…"
                  : reserved
                    ? "Reserved ✓"
                    : "Reserve This Configuration"}
              </button>
              <p className="mt-3 text-center text-[10px] text-ivory/35">
                {apiEnabled
                  ? "Pricing verified at checkout · Handmade to order"
                  : "Demo mode · connect the API for live reservations"}
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
