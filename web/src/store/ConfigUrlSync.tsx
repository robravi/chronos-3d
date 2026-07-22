"use client";

import { useEffect } from "react";
import { configFromSearchParams, configToSearchParams } from "@/lib/catalog";
import { useConfiguratorStore } from "./useConfiguratorStore";

/**
 * Two-way binding between the configuration and the URL query string:
 * hydrates once on load (shareable links), then mirrors every change via
 * debounced history.replaceState — no navigation, no server round-trip.
 */
export function ConfigUrlSync() {
  const hydrate = useConfiguratorStore((state) => state.hydrate);

  useEffect(() => {
    hydrate(configFromSearchParams(new URLSearchParams(window.location.search)));

    let timeout: ReturnType<typeof setTimeout>;
    const unsubscribe = useConfiguratorStore.subscribe(
      (state) => state.config,
      (config) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => {
          const query = configToSearchParams(config).toString();
          const url = query ? `${window.location.pathname}?${query}` : window.location.pathname;
          window.history.replaceState(null, "", url);
        }, 250);
      },
    );
    return () => {
      clearTimeout(timeout);
      unsubscribe();
    };
  }, [hydrate]);

  return null;
}
