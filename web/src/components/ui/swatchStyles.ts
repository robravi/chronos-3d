/** CSS material previews for the option swatches — tiny fake renders of each finish. */
export const SWATCH_STYLES: Record<string, string> = {
  // Case metals
  steel: "radial-gradient(circle at 35% 30%, #f5f6f8, #9ea3ab 55%, #5d6167)",
  titanium: "radial-gradient(circle at 35% 30%, #c9cdd3, #7d838b 55%, #4b5057)",
  roseGold: "radial-gradient(circle at 35% 30%, #f7cfae, #d99668 55%, #8f5433)",
  carbon:
    "radial-gradient(circle at 35% 30%, #3f3f47, #17171b 65%), repeating-linear-gradient(45deg, #22222a 0 3px, #17171b 3px 6px)",
  // Dials
  sunburstBlue:
    "conic-gradient(from 0deg, #3a6fb7, #0c2247 25%, #34619f 50%, #0c2247 75%, #3a6fb7)",
  matteBlack: "radial-gradient(circle at 40% 35%, #26262b, #101013 70%)",
  opalineWhite: "radial-gradient(circle at 40% 35%, #fffdf6, #d8d2c4 75%)",
  // Strap colors
  black: "radial-gradient(circle at 40% 35%, #2e2a26, #141210 70%)",
  brown: "radial-gradient(circle at 40% 35%, #7a4a26, #3c2312 75%)",
  olive: "radial-gradient(circle at 40% 35%, #5c5c40, #34341f 75%)",
  navy: "radial-gradient(circle at 40% 35%, #2c3d63, #131b30 75%)",
  bond: "linear-gradient(90deg, #1b1b1d 0 20%, #5e6163 20% 40%, #1b1b1d 40% 60%, #5e6163 60% 80%, #1b1b1d 80%)",
};
