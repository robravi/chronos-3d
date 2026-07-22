"use client";

import { useEffect, useRef, useState } from "react";

/** Copies the current URL — the query string IS the configuration. */
export function ShareButton() {
  const [copied, setCopied] = useState(false);
  const timeout = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timeout.current), []);

  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          setCopied(true);
          clearTimeout(timeout.current);
          timeout.current = setTimeout(() => setCopied(false), 2000);
        } catch {
          // Clipboard unavailable (permissions/http) — nothing sensible to do.
        }
      }}
      className="pointer-events-auto rounded-full border border-white/15 bg-black/40 px-4
                 py-2 text-[11px] uppercase tracking-[0.18em] text-ivory/70 backdrop-blur-md
                 transition-colors duration-200 hover:border-gold/50 hover:text-gold"
    >
      {copied ? "Link Copied ✓" : "Share Design"}
    </button>
  );
}
