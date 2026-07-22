import { SceneCanvas } from "@/components/scene/SceneCanvas";
import { CartDrawer } from "@/components/ui/CartDrawer";
import { ConfiguratorPanel } from "@/components/ui/ConfiguratorPanel";
import { ShareButton } from "@/components/ui/ShareButton";

export default function Home() {
  return (
    <main className="relative h-dvh w-full overflow-hidden bg-[#0a0a0c]">
      {/* 3D stage — full viewport, the watch is always the hero. */}
      <div className="absolute inset-0">
        <SceneCanvas />
      </div>

      {/* Brand mark. */}
      <header className="pointer-events-none absolute left-6 top-6 z-10 md:left-10 md:top-8">
        <h1 className="font-serif text-2xl tracking-[0.34em] text-ivory">CHRONOS</h1>
        <p className="mt-1 text-[10px] uppercase tracking-[0.3em] text-gold/70">
          Bespoke Atelier · Genève
        </p>
      </header>

      {/* Controls: side panel on desktop, bottom sheet on mobile. */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[46dvh]
                   md:inset-x-auto md:bottom-6 md:right-6 md:top-24 md:h-auto md:w-[370px]"
      >
        <ConfiguratorPanel />
      </div>

      {/* Share the exact configuration — the URL carries it. */}
      <div className="pointer-events-none absolute bottom-[48dvh] left-6 z-10 md:bottom-8 md:left-10">
        <ShareButton />
      </div>

      <CartDrawer />
    </main>
  );
}
