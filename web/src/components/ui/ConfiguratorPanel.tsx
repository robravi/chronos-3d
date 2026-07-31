"use client";

import { motion } from "motion/react";
import { CATALOG, strapColorsFor, type WatchConfig, type ZodiacSign } from "@/lib/catalog";
import { ZODIAC_STYLES } from "@/lib/zodiac";
import { useConfiguratorStore, type FocusPart } from "@/store/useConfiguratorStore";
import { PriceBar } from "./PriceBar";
import { SWATCH_STYLES } from "./swatchStyles";

interface Section {
  key: keyof WatchConfig;
  label: string;
  focus: FocusPart;
  kind: "swatch" | "pill";
}

const SECTIONS: Section[] = [
  { key: "caseMaterial", label: "Case Material", focus: "case", kind: "swatch" },
  { key: "bezelType", label: "Bezel", focus: "bezel", kind: "pill" },
  { key: "dialColor", label: "Dial", focus: "dial", kind: "swatch" },
  { key: "markerStyle", label: "Markers", focus: "dial", kind: "pill" },
  { key: "zodiacSign", label: "Zodiac", focus: "dial", kind: "pill" },
  { key: "strapType", label: "Strap", focus: "strap", kind: "pill" },
  { key: "strapColor", label: "Strap Color", focus: "strap", kind: "swatch" },
];

const formatDelta = (price: number) => (price > 0 ? `+$${price.toLocaleString("en-US")}` : "");

export function ConfiguratorPanel() {
  const config = useConfiguratorStore((state) => state.config);
  const setOption = useConfiguratorStore((state) => state.setOption);
  const setFocusPart = useConfiguratorStore((state) => state.setFocusPart);

  // Radio-group keyboard model: arrows move the selection within a section,
  // focus follows the newly checked option after React re-renders.
  const handleOptionKeys = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    section: Section,
    options: readonly string[],
    selected: string,
  ) => {
    const step =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? 1
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? -1
          : 0;
    if (step === 0) return;
    event.preventDefault();
    const group = event.currentTarget.closest('[role="radiogroup"]');
    const next = options[(options.indexOf(selected) + step + options.length) % options.length];
    setOption(section.key, next as never);
    setFocusPart(section.focus);
    requestAnimationFrame(() => {
      group?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus();
    });
  };

  return (
    <aside className="no-scrollbar flex h-full flex-col overflow-hidden bg-[#0d0d10]">
      <header className="border-b border-white/8 px-7 pb-5 pt-6">
        <h2 className="font-serif text-xl tracking-[0.28em] text-ivory">ATELIER</h2>
        <p className="mt-1.5 text-[10px] uppercase tracking-[0.26em] text-ivory/35">
          Compose your timepiece
        </p>
      </header>

      <motion.div
        className="no-scrollbar flex-1 overflow-y-auto px-7 py-4"
        initial="hidden"
        animate="visible"
        variants={{ visible: { transition: { staggerChildren: 0.06 } } }}
      >
        {SECTIONS.map((section) => {
          const options =
            section.key === "strapColor"
              ? strapColorsFor(config.strapType)
              : (Object.keys(CATALOG[section.key]) as string[]);
          const catalog = CATALOG[section.key] as Record<string, { label: string; price: number }>;
          const selected = config[section.key];

          return (
            <motion.section
              key={section.key}
              className="border-b border-white/5 py-5 last:border-b-0"
              variants={{
                hidden: { opacity: 0, y: 14 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
              }}
            >
              <button
                type="button"
                onClick={() => setFocusPart(section.focus)}
                className="flex w-full items-baseline justify-between text-left"
              >
                <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-gold/80">
                  {section.label}
                </span>
                <span className="font-serif text-sm text-ivory/85">{catalog[selected].label}</span>
              </button>

              <div
                role="radiogroup"
                aria-label={section.label}
                className="mt-3 flex flex-wrap items-center gap-2.5"
              >
                {options.map((option) =>
                  section.kind === "swatch" ? (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      title={`${catalog[option].label} ${formatDelta(catalog[option].price)}`}
                      aria-label={`${catalog[option].label}${
                        catalog[option].price > 0 ? `, ${formatDelta(catalog[option].price)}` : ""
                      }`}
                      aria-checked={selected === option}
                      tabIndex={selected === option ? 0 : -1}
                      onKeyDown={(event) => handleOptionKeys(event, section, options, selected)}
                      onClick={() => {
                        setOption(section.key, option as never);
                        setFocusPart(section.focus);
                      }}
                      className={`h-9 w-9 rounded-full transition-all duration-200 ${
                        selected === option
                          ? "scale-110 ring-2 ring-gold ring-offset-2 ring-offset-[#0d0d10]"
                          : "ring-1 ring-white/15 hover:scale-105 hover:ring-white/40"
                      }`}
                      style={{ background: SWATCH_STYLES[option] }}
                    />
                  ) : (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={selected === option}
                      tabIndex={selected === option ? 0 : -1}
                      onKeyDown={(event) => handleOptionKeys(event, section, options, selected)}
                      onClick={() => {
                        setOption(section.key, option as never);
                        setFocusPart(section.focus);
                      }}
                      className={`rounded-full border px-3.5 py-1.5 text-xs tracking-wide transition-colors duration-200 ${
                        selected === option
                          ? "border-gold/70 bg-gold/10 text-gold"
                          : "border-white/12 text-ivory/70 hover:border-white/35 hover:text-ivory"
                      }`}
                    >
                      {/* Zodiac chips carry their sign's power color — the same
                          ink the constellation glows in on the dial. */}
                      {section.key === "zodiacSign" && option !== "none" && (
                        <span
                          aria-hidden
                          className="mr-1.5 inline-block h-2 w-2 rounded-full align-middle"
                          style={{
                            background: ZODIAC_STYLES[option as Exclude<ZodiacSign, "none">].color,
                          }}
                        />
                      )}
                      {catalog[option].label}
                      {catalog[option].price > 0 && (
                        <span className="ml-1.5 text-[10px] text-ivory/40">
                          {formatDelta(catalog[option].price)}
                        </span>
                      )}
                    </button>
                  ),
                )}
              </div>
            </motion.section>
          );
        })}
      </motion.div>

      <PriceBar />
    </aside>
  );
}
