import type { Metadata } from "next";
import Link from "next/link";
import { EditionCard } from "@/components/collection/EditionCard";
import { editionsFor, type Edition } from "@/lib/editions";

export const metadata: Metadata = {
  title: "Chronos — The Collection",
  description:
    "Eight curated Calibre One editions — or design your own in the atelier. Real-time 3D, live pricing.",
  openGraph: {
    title: "Chronos — The Collection",
    description: "Eight curated Calibre One editions, each customizable in the 3D atelier.",
    images: ["/editions/regate.png"],
  },
};

/** One audience's grid: hairlined heading in the house language, then four cards. */
function CollectionSection({
  id,
  title,
  editions,
  priority = false,
}: {
  id: string;
  title: string;
  editions: Edition[];
  priority?: boolean;
}) {
  return (
    <section aria-labelledby={id} className="mx-auto max-w-7xl px-6 md:px-10">
      <div className="flex items-center gap-6 pt-14">
        <span aria-hidden className="h-px w-10 bg-gold/40" />
        <h2
          id={id}
          className="shrink-0 font-serif text-xl uppercase tracking-[0.3em] text-ivory md:text-2xl"
        >
          {title}
        </h2>
        <span aria-hidden className="h-px flex-1 bg-ivory/10" />
      </div>

      <div className="grid grid-cols-1 gap-x-8 gap-y-14 pt-10 sm:grid-cols-2 lg:grid-cols-4">
        {editions.map((edition) => (
          <EditionCard key={edition.slug} edition={edition} priority={priority} />
        ))}
      </div>
    </section>
  );
}

/**
 * The brand landing page: a collection grid in the reference site's language —
 * black void, portrait stills, letterspaced names, oversized cropped serif at
 * the foot. Every card deep-links into the atelier preloaded with its config.
 */
export default function Collection() {
  return (
    <main className="min-h-dvh bg-[#060607]">
      {/* Header row. */}
      <header className="mx-auto flex max-w-7xl items-start justify-between px-6 pt-8 md:px-10">
        <div>
          <p className="font-serif text-2xl tracking-[0.34em] text-ivory">CHRONOS</p>
          <p className="mt-1 text-[10px] uppercase tracking-[0.3em] text-gold/70">Genève</p>
        </div>
        <Link
          href="/atelier"
          className="rounded-full border border-gold/50 bg-gold/5 px-5 py-2.5 text-[11px]
                     font-medium uppercase tracking-[0.18em] text-gold transition-colors
                     duration-200 hover:bg-gold hover:text-[#0d0d10]"
        >
          Design Yours
        </Link>
      </header>

      {/* Intro. */}
      <section className="mx-auto max-w-7xl px-6 pb-4 pt-16 text-center md:px-10 md:pt-20">
        <p className="text-[11px] uppercase tracking-[0.32em] text-gold/80">The Collection</p>
        <h1 className="mx-auto mt-4 max-w-3xl font-serif text-4xl leading-tight text-ivory md:text-5xl">
          Calibre One, eight ways
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-ivory/50">
          Each edition is a starting point — open any of them in the atelier and make it yours,
          from case metal to the last stitch.
        </p>
      </section>

      {/* Him / Her sections. */}
      <div className="pb-14">
        <CollectionSection id="for-him" title="For Him" editions={editionsFor("him")} priority />
        <CollectionSection id="for-her" title="For Her" editions={editionsFor("her")} />
      </div>

      {/* Foot — the oversized baseline-cropped wordmark. */}
      <div aria-hidden className="select-none overflow-hidden pt-10">
        <p
          className="translate-y-[5%] whitespace-nowrap text-center font-serif text-[16vw]
                     leading-none text-ivory/85 md:text-[11vw]"
        >
          CHRONOS
        </p>
      </div>
    </main>
  );
}
