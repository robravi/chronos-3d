"use client";

import dynamic from "next/dynamic";
import { ConfigUrlSync } from "@/store/ConfigUrlSync";

/**
 * The R3F canvas is client-only (WebGL). The page shell around it stays
 * server-rendered for SEO; this boundary is where the 3D world hydrates in.
 */
const WatchScene = dynamic(() => import("./WatchScene"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-[#0a0a0c]">
      <p className="font-serif text-sm tracking-[0.4em] text-[#c9a961]">CHRONOS</p>
    </div>
  ),
});

export function SceneCanvas() {
  return (
    <div className="h-full w-full">
      <ConfigUrlSync />
      <WatchScene />
    </div>
  );
}
