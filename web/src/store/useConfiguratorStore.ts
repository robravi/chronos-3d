import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import {
  DEFAULT_CONFIG,
  strapColorsFor,
  type StrapColor,
  type WatchConfig,
} from "@/lib/catalog";

export type FocusPart = "dial" | "bezel" | "case" | "strap" | null;

interface ConfiguratorState {
  config: WatchConfig;
  /** Camera focus target — set by clicking a part or a sidebar section. */
  focusPart: FocusPart;
  /** True while the user is dragging OrbitControls; pauses idle motion. */
  interacting: boolean;
  cartOpen: boolean;

  setOption: <K extends keyof WatchConfig>(key: K, value: WatchConfig[K]) => void;
  hydrate: (config: WatchConfig) => void;
  setFocusPart: (part: FocusPart) => void;
  setInteracting: (interacting: boolean) => void;
  setCartOpen: (open: boolean) => void;
}

export const useConfiguratorStore = create<ConfiguratorState>()(
  subscribeWithSelector((set) => ({
    config: DEFAULT_CONFIG,
    focusPart: null,
    interacting: false,
    cartOpen: false,

    setOption: (key, value) =>
      set((state) => {
        const config = { ...state.config, [key]: value };
        // Strap colors are scoped per strap type — reconcile on type change.
        if (key === "strapType") {
          const valid = strapColorsFor(config.strapType);
          if (!(valid as readonly StrapColor[]).includes(config.strapColor)) {
            config.strapColor = valid[0];
          }
        }
        return { config };
      }),

    hydrate: (config) => set({ config }),
    setFocusPart: (focusPart) => set({ focusPart }),
    setInteracting: (interacting) => set({ interacting }),
    setCartOpen: (cartOpen) => set({ cartOpen }),
  })),
);
