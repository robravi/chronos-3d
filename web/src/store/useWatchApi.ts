"use client";

import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import {
  apiEnabled,
  fetchCatalog,
  requestQuote,
  reserveConfiguration,
} from "@/lib/api";
import type { WatchConfig } from "@/lib/catalog";

/**
 * Server-state layer (TanStack Query) — cleanly separated from Zustand,
 * which owns only client state (current configuration, camera focus).
 */

/** Fires once on mount; long staleTime. Doubles as an Azure cold-start warmer. */
export function useCatalogWarmup() {
  return useQuery({
    queryKey: ["catalog"],
    queryFn: fetchCatalog,
    enabled: apiEnabled,
    staleTime: Infinity,
    retry: 1,
  });
}

/** Authoritative quote, keyed on the whole config object; never flashes stale totals. */
export function useServerQuote(config: WatchConfig, enabled: boolean) {
  return useQuery({
    queryKey: ["quote", config],
    queryFn: () => requestQuote(config),
    enabled: apiEnabled && enabled,
    staleTime: 5 * 60 * 1000,
    placeholderData: keepPreviousData,
  });
}

export function useReserveMutation() {
  return useMutation({ mutationFn: reserveConfiguration });
}
