import type { Metadata } from "next";
import Link from "next/link";
import { SceneCanvas } from "@/components/scene/SceneCanvas";
import { CartDrawer } from "@/components/ui/CartDrawer";
import { ConfiguratorPanel } from "@/components/ui/ConfiguratorPanel";
import { ResetViewButton } from "@/components/ui/ResetViewButton";
import { ShareButton } from "@/components/ui/ShareButton";
import { StageCaption } from "@/components/ui/StageCaption";

export const metadata: Metadata = {
  title: "Chronos Atelier — Design Your Timepiece",
  description:
    "Compose your Calibre One in real-time 3D: case metals, dials, bezels and straps with live, server-verified pricing.",
};

/**
 * The configurator. Layout follows the leading-configurator pattern: the
 * watch owns a dedicated stage column that the controls never overlap — a
 * fixed right rail on desktop, a bottom sheet on mobile.
 *
 * `?studio=1` renders the bare stage (no overlays) — used by
 * scripts/render-editions.mjs to produce the collection's product stills.
 */
export default async function Atelier({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const studio = params.studio === "1";

  if (studio) {
    return (
      <main className="h-dvh w-full bg-[#060607]">
        <SceneCanvas hideHint />
      </main>
    );
  }

  return (
    <main
      className="flex h-dvh w-full flex-col overflow-hidden bg-[#060607]
                 md:grid md:grid-cols-[minmax(0,1fr)_400px] md:grid-rows-[minmax(0,1fr)]"
    >
      {/* Stage — the watch is always centered in this wrapper. */}
      <section className="relative min-h-0 flex-1 md:h-full" aria-label="Watch preview">
        <SceneCanvas />

        {/* Brand mark + way back to the collection. */}
        <header className="absolute left-6 top-6 z-10 md:left-10 md:top-8">
          <h1 className="pointer-events-none font-serif text-2xl tracking-[0.34em] text-ivory">
            CHRONOS
          </h1>
          <p className="pointer-events-none mt-1 text-[10px] uppercase tracking-[0.3em] text-gold/70">
            Genève
          </p>
          <Link
            href="/"
            className="mt-3 inline-block text-[11px] uppercase tracking-[0.22em] text-ivory/50
                       transition-colors hover:text-gold"
          >
            ← Collection
          </Link>
        </header>

        {/* Oversized model name, deliberately cropped at the stage's bottom
            edge and layered over the watch — the Jacob & Co. signature. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] select-none
                     overflow-hidden text-center"
        >
          <p
            className="translate-y-[5%] whitespace-nowrap font-serif text-[15vw] leading-none
                       text-ivory/90 md:text-[7.5vw]"
          >
            CALIBRE ONE
          </p>
        </div>

        {/* Current configuration + share, layered over the title like the
            reference site's stage CTAs. */}
        <div className="pointer-events-none absolute bottom-6 left-6 z-10 flex flex-col gap-3 md:bottom-8 md:left-10">
          <StageCaption />
          <div>
            <ShareButton />
          </div>
        </div>

        {/* The way back after rotating/zooming. */}
        <div className="pointer-events-none absolute bottom-6 right-6 z-10 md:bottom-8 md:right-10">
          <ResetViewButton />
        </div>
      </section>

      {/* Controls rail. */}
      <section
        className="h-[44dvh] border-t border-gold/15 md:h-full md:border-l md:border-t-0"
        aria-label="Configurator"
      >
        <ConfiguratorPanel />
      </section>

      <CartDrawer />
    </main>
  );
}
