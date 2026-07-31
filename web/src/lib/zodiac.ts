import type { ZodiacSign } from "./catalog";

/**
 * Simplified real constellation figures for the celestial dial. Coordinates
 * are normalized to [-1, 1]² (+x right, +y up) and mapped into a patch on the
 * dial overlay texture. `mag` (0..1) scales star size and glow; each
 * constellation's alpha star is 1.0. Hand-tuned visually via qa-shot.
 */
export interface Constellation {
  stars: [x: number, y: number, mag?: number][];
  lines: [from: number, to: number][];
}

/**
 * Ecliptic order, starting at Aries — the wheel is drawn in this order with
 * the selected sign rotated to 12 o'clock.
 */
export const ZODIAC_WHEEL = [
  "aries", "taurus", "gemini", "cancer", "leo", "virgo",
  "libra", "scorpio", "sagittarius", "capricorn", "aquarius", "pisces",
] as const;

export interface ZodiacStyle {
  /** The sign's traditional power color, luminance-tuned to read on the celestial night base. */
  color: string;
  colorName: string;
  /** Astronomical glyph; U+FE0E forces text presentation over emoji. */
  glyph: string;
}

export const ZODIAC_STYLES: Record<Exclude<ZodiacSign, "none">, ZodiacStyle> = {
  aries: { color: "#e4483e", colorName: "Red", glyph: "♈︎" },
  taurus: { color: "#8fb04d", colorName: "Green", glyph: "♉︎" },
  gemini: { color: "#f2b52e", colorName: "Yellow", glyph: "♊︎" },
  cancer: { color: "#dde3ea", colorName: "Silver", glyph: "♋︎" },
  leo: { color: "#f27b35", colorName: "Orange", glyph: "♌︎" },
  virgo: { color: "#b57a4e", colorName: "Brown", glyph: "♍︎" },
  libra: { color: "#f2a8bb", colorName: "Pink", glyph: "♎︎" },
  scorpio: { color: "#939aa8", colorName: "Obsidian", glyph: "♏︎" },
  sagittarius: { color: "#ab7fe0", colorName: "Purple", glyph: "♐︎" },
  capricorn: { color: "#a39d94", colorName: "Charcoal", glyph: "♑︎" },
  aquarius: { color: "#5e93f0", colorName: "Blue", glyph: "♒︎" },
  pisces: { color: "#7fd6b6", colorName: "Seafoam", glyph: "♓︎" },
};

export const ZODIAC_CONSTELLATIONS: Record<Exclude<ZodiacSign, "none">, Constellation> = {
  // Hamal–Sheratan–Mesarthim hook plus 41 Ari.
  aries: {
    stars: [[-0.85, 0.55, 0.5], [-0.15, 0.25, 1.0], [0.45, -0.15, 0.8], [0.6, -0.5, 0.5]],
    lines: [[0, 1], [1, 2], [2, 3]],
  },
  // Hyades V (Aldebaran at one arm) with horns to Elnath / zeta Tau.
  taurus: {
    stars: [
      [-0.95, 0.75, 0.8], [-0.85, -0.05, 0.5], [-0.1, 0.45, 0.5],
      [0.0, -0.15, 1.0], [0.35, 0.15, 0.5], [0.8, 0.05, 0.4],
    ],
    lines: [[0, 2], [1, 3], [2, 4], [3, 4], [4, 5]],
  },
  // Twin stick figures, Castor & Pollux heads, rung between waists.
  gemini: {
    stars: [
      [-0.5, 0.78, 0.9], [-0.75, 0.35, 1.0], [-0.05, 0.6, 0.4], [0.0, 0.15, 0.5],
      [0.75, -0.3, 0.8], [0.7, 0.55, 0.5], [0.45, -0.15, 0.4],
    ],
    lines: [[0, 2], [2, 5], [1, 3], [3, 6], [6, 4], [2, 3]],
  },
  // Faint inverted Y around delta Cnc.
  cancer: {
    stars: [[-0.1, 0.85, 0.5], [0.0, 0.25, 0.5], [0.05, -0.05, 0.7], [0.6, -0.5, 0.5], [-0.65, -0.75, 0.7]],
    lines: [[0, 1], [1, 2], [2, 3], [2, 4]],
  },
  // The sickle (Regulus at its base) plus the Denebola hindquarter triangle.
  leo: {
    stars: [
      [0.55, -0.45, 1.0], [0.5, -0.05, 0.4], [0.55, 0.3, 0.8], [0.35, 0.6, 0.4], [0.05, 0.75, 0.4],
      [-0.05, 0.45, 0.5], [-0.35, -0.3, 0.5], [-0.5, 0.15, 0.6], [-0.9, -0.05, 0.8],
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [1, 6], [6, 7], [6, 8], [7, 8]],
  },
  // Y with Spica blazing at the foot.
  virgo: {
    stars: [
      [0.15, -0.85, 1.0], [0.05, -0.1, 0.7], [-0.25, 0.35, 0.5],
      [-0.5, 0.75, 0.7], [0.5, 0.1, 0.4], [0.85, 0.35, 0.5],
    ],
    lines: [[0, 1], [1, 2], [2, 3], [1, 4], [4, 5]],
  },
  // The scales: alpha–beta–gamma triangle with hanging pans.
  libra: {
    stars: [[0.4, -0.1, 0.8], [-0.05, 0.6, 0.8], [-0.5, 0.4, 0.5], [0.3, -0.7, 0.5], [-0.55, -0.65, 0.4]],
    lines: [[0, 1], [1, 2], [0, 2], [0, 3], [2, 4]],
  },
  // Three-star head fan, Antares heart, curling tail to Shaula.
  scorpio: {
    stars: [
      [0.85, 0.6, 0.6], [0.8, 0.3, 0.6], [0.8, 0.0, 0.5], [0.45, 0.1, 1.0], [0.3, -0.15, 0.4],
      [0.1, -0.4, 0.6], [-0.15, -0.65, 0.5], [-0.55, -0.75, 0.6], [-0.8, -0.35, 0.8],
    ],
    lines: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8]],
  },
  // The teapot: spout, lid, body, handle (Nunki on the handle).
  sagittarius: {
    stars: [
      [0.85, -0.05, 0.6], [0.4, 0.15, 0.6], [0.35, -0.45, 0.9], [0.1, 0.55, 0.6],
      [-0.2, 0.2, 0.4], [-0.25, -0.4, 0.7], [-0.6, 0.35, 0.8], [-0.75, -0.05, 0.4],
    ],
    lines: [[0, 1], [0, 2], [1, 2], [1, 3], [3, 4], [1, 4], [2, 5], [4, 5], [4, 6], [6, 7], [5, 7]],
  },
  // The sea-goat's wide grin: Algedi/Dabih west, Deneb Algedi east.
  capricorn: {
    stars: [
      [-0.85, 0.45, 0.7], [-0.75, 0.1, 0.7], [-0.35, -0.5, 0.4],
      [0.2, -0.55, 0.5], [0.8, 0.35, 0.8], [0.6, 0.25, 0.5],
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 5], [5, 4], [0, 4]],
  },
  // Sadalsuud–Sadalmelik shoulder line, water-jar Y, stream falling to Skat.
  aquarius: {
    stars: [
      [-0.8, 0.3, 0.8], [-0.25, 0.5, 0.8], [0.1, 0.35, 0.5], [0.3, 0.55, 0.4],
      [0.55, 0.45, 0.4], [0.3, 0.8, 0.4], [0.45, -0.6, 0.6], [0.7, -0.15, 0.4],
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [4, 7], [7, 6]],
  },
  // Two cords from the Alrescha knot: northern fish and the circlet.
  pisces: {
    stars: [
      [0.15, -0.8, 0.7], [0.05, -0.35, 0.4], [-0.1, 0.05, 0.5], [-0.35, 0.5, 0.4],
      [-0.52, 0.72, 0.5], [0.5, -0.45, 0.4], [0.8, -0.15, 0.5], [0.9, -0.45, 0.4],
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 5]],
  },
};
