/**
 * Single client-side source of truth for options, display names and price deltas.
 * Mirrors api/Chronos.Api/catalog.json — the server quote is authoritative at cart time;
 * this copy powers instant optimistic pricing and offline/client-only mode.
 */

export const CASE_MATERIALS = ["steel", "titanium", "roseGold", "carbon"] as const;
export const STRAP_TYPES = ["oyster", "alligator", "nato"] as const;
export const STRAP_COLORS = {
  oyster: ["steel"],
  alligator: ["black", "brown"],
  nato: ["black", "olive", "navy", "bond"],
} as const;
export const DIAL_COLORS = ["sunburstBlue", "matteBlack", "opalineWhite"] as const;
export const MARKER_STYLES = ["applied", "roman"] as const;
export const BEZEL_TYPES = ["plain", "fluted", "tachymeter"] as const;
export const ZODIAC_SIGNS = [
  "none", "aries", "taurus", "gemini", "cancer", "leo", "virgo",
  "libra", "scorpio", "sagittarius", "capricorn", "aquarius", "pisces",
] as const;

export type CaseMaterial = (typeof CASE_MATERIALS)[number];
export type StrapType = (typeof STRAP_TYPES)[number];
export type StrapColor = (typeof STRAP_COLORS)[StrapType][number];
export type DialColor = (typeof DIAL_COLORS)[number];
export type MarkerStyle = (typeof MARKER_STYLES)[number];
export type BezelType = (typeof BEZEL_TYPES)[number];
export type ZodiacSign = (typeof ZODIAC_SIGNS)[number];

export interface WatchConfig {
  caseMaterial: CaseMaterial;
  strapType: StrapType;
  strapColor: StrapColor;
  dialColor: DialColor;
  markerStyle: MarkerStyle;
  bezelType: BezelType;
  zodiacSign: ZodiacSign;
}

export const DEFAULT_CONFIG: WatchConfig = {
  caseMaterial: "steel",
  strapType: "oyster",
  strapColor: "steel",
  dialColor: "sunburstBlue",
  markerStyle: "applied",
  bezelType: "fluted",
  zodiacSign: "none",
};

export const BASE_PRICE = 4_800;

interface OptionMeta {
  label: string;
  price: number;
}

export const CATALOG: {
  caseMaterial: Record<CaseMaterial, OptionMeta>;
  strapType: Record<StrapType, OptionMeta>;
  strapColor: Record<StrapColor, OptionMeta>;
  dialColor: Record<DialColor, OptionMeta>;
  markerStyle: Record<MarkerStyle, OptionMeta>;
  bezelType: Record<BezelType, OptionMeta>;
  zodiacSign: Record<ZodiacSign, OptionMeta>;
} = {
  caseMaterial: {
    steel: { label: "Polished Steel", price: 0 },
    titanium: { label: "Brushed Titanium", price: 900 },
    roseGold: { label: "Rose Gold", price: 7_400 },
    carbon: { label: "Forged Carbon", price: 2_600 },
  },
  strapType: {
    oyster: { label: "Oyster Bracelet", price: 1_200 },
    alligator: { label: "Alligator Leather", price: 650 },
    nato: { label: "NATO Nylon", price: 0 },
  },
  strapColor: {
    steel: { label: "Steel", price: 0 },
    black: { label: "Noir", price: 0 },
    brown: { label: "Cognac", price: 40 },
    olive: { label: "Olive", price: 0 },
    navy: { label: "Navy", price: 0 },
    bond: { label: "Bond Stripe", price: 25 },
  },
  dialColor: {
    sunburstBlue: { label: "Sunburst Blue", price: 350 },
    matteBlack: { label: "Matte Black", price: 0 },
    opalineWhite: { label: "Opaline White", price: 200 },
  },
  markerStyle: {
    applied: { label: "Applied Indexes", price: 0 },
    roman: { label: "Roman Numerals", price: 280 },
  },
  bezelType: {
    plain: { label: "Polished", price: 0 },
    fluted: { label: "Fluted", price: 850 },
    tachymeter: { label: "Tachymeter", price: 500 },
  },
  zodiacSign: {
    none: { label: "None", price: 0 },
    aries: { label: "Aries", price: 450 },
    taurus: { label: "Taurus", price: 450 },
    gemini: { label: "Gemini", price: 450 },
    cancer: { label: "Cancer", price: 450 },
    leo: { label: "Leo", price: 450 },
    virgo: { label: "Virgo", price: 450 },
    libra: { label: "Libra", price: 450 },
    scorpio: { label: "Scorpio", price: 450 },
    sagittarius: { label: "Sagittarius", price: 450 },
    capricorn: { label: "Capricorn", price: 450 },
    aquarius: { label: "Aquarius", price: 450 },
    pisces: { label: "Pisces", price: 450 },
  },
};

export function computePrice(config: WatchConfig): number {
  return (
    BASE_PRICE +
    CATALOG.caseMaterial[config.caseMaterial].price +
    CATALOG.strapType[config.strapType].price +
    CATALOG.strapColor[config.strapColor].price +
    CATALOG.dialColor[config.dialColor].price +
    CATALOG.markerStyle[config.markerStyle].price +
    CATALOG.bezelType[config.bezelType].price +
    CATALOG.zodiacSign[config.zodiacSign].price
  );
}

export function strapColorsFor(type: StrapType): readonly StrapColor[] {
  return STRAP_COLORS[type];
}

/* ---------- URL serialization (shareable configurations) ---------- */

const URL_KEYS: Record<keyof WatchConfig, string> = {
  caseMaterial: "case",
  strapType: "strap",
  strapColor: "color",
  dialColor: "dial",
  markerStyle: "markers",
  bezelType: "bezel",
  zodiacSign: "zodiac",
};

export function configToSearchParams(config: WatchConfig): URLSearchParams {
  const params = new URLSearchParams();
  for (const [key, short] of Object.entries(URL_KEYS) as [keyof WatchConfig, string][]) {
    if (config[key] !== DEFAULT_CONFIG[key]) params.set(short, config[key]);
  }
  return params;
}

/** Invalid or unknown params fall back to defaults — a shared link never breaks. */
export function configFromSearchParams(params: URLSearchParams): WatchConfig {
  const pick = <T extends string>(short: string, valid: readonly T[], fallback: T): T => {
    const raw = params.get(short);
    return raw !== null && (valid as readonly string[]).includes(raw) ? (raw as T) : fallback;
  };
  const strapType = pick(URL_KEYS.strapType, STRAP_TYPES, DEFAULT_CONFIG.strapType);
  const validColors = strapColorsFor(strapType);
  return {
    caseMaterial: pick(URL_KEYS.caseMaterial, CASE_MATERIALS, DEFAULT_CONFIG.caseMaterial),
    strapType,
    strapColor: pick(URL_KEYS.strapColor, validColors, validColors[0]),
    dialColor: pick(URL_KEYS.dialColor, DIAL_COLORS, DEFAULT_CONFIG.dialColor),
    markerStyle: pick(URL_KEYS.markerStyle, MARKER_STYLES, DEFAULT_CONFIG.markerStyle),
    bezelType: pick(URL_KEYS.bezelType, BEZEL_TYPES, DEFAULT_CONFIG.bezelType),
    zodiacSign: pick(URL_KEYS.zodiacSign, ZODIAC_SIGNS, DEFAULT_CONFIG.zodiacSign),
  };
}
