import editionsData from "./editions.json";
import { computePrice, configToSearchParams, type WatchConfig } from "./catalog";

/**
 * The curated collection. Data lives in editions.json (shared with the
 * render script); this module types it and derives links and prices from
 * the same catalog the atelier and the .NET API use — nothing can drift.
 */

export type Audience = "him" | "her";

export interface Edition {
  slug: string;
  name: string;
  tagline: string;
  audience: Audience;
  config: WatchConfig;
}

export const EDITIONS = editionsData as Edition[];

/** Editions for one audience, preserving collection order. */
export function editionsFor(audience: Audience): Edition[] {
  return EDITIONS.filter((edition) => edition.audience === audience);
}

/** Deep link into the atelier preloaded with this edition's configuration. */
export function editionHref(edition: Edition): string {
  const params = configToSearchParams(edition.config).toString();
  return params ? `/atelier?${params}` : "/atelier";
}

export function editionPrice(edition: Edition): number {
  return computePrice(edition.config);
}

export function editionImage(edition: Edition): string {
  return `/editions/${edition.slug}.png`;
}
