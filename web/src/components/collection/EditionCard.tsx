import Image from "next/image";
import Link from "next/link";
import { editionHref, editionImage, editionPrice, type Edition } from "@/lib/editions";

const formatUsd = (value: number) =>
  value.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

/**
 * One timepiece in the collection grid. Pure CSS hover (no JS motion) —
 * image lift + underline turning gold, the reference site's grid pattern.
 * The whole card deep-links into the atelier with this configuration.
 */
export function EditionCard({ edition, priority = false }: { edition: Edition; priority?: boolean }) {
  return (
    <Link href={editionHref(edition)} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden bg-[#0a0a0c]">
        <Image
          src={editionImage(edition)}
          alt={`Chronos Calibre One — ${edition.name}`}
          fill
          priority={priority}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
      </div>

      <div className="mt-5 text-center">
        <h3 className="inline-block text-[13px] uppercase tracking-[0.24em] text-ivory">
          {edition.name}
          <span
            className="mt-1.5 block h-px origin-center scale-x-75 bg-ivory/25 transition-all
                       duration-300 group-hover:scale-x-100 group-hover:bg-gold/80"
          />
        </h3>
        <p className="mt-2 text-[11px] leading-relaxed text-ivory/45">{edition.tagline}</p>
        <p className="mt-2 font-serif text-lg tabular-nums text-ivory/85">
          {formatUsd(editionPrice(edition))}
        </p>
      </div>
    </Link>
  );
}
