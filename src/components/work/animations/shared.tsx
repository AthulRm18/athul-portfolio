"use client";

import type { ReactNode } from "react";

/** Ink tokens come from the card theme (set as CSS vars on the art frame). */
export const INK = "var(--hairline-hi, #1e293b)";
export const EDGE = "var(--hairline-edge, rgba(30,41,59,0.78))";
export const MID = "var(--hairline-mid, rgba(30,41,59,0.56))";
export const LO = "var(--hairline-lo, rgba(30,41,59,0.14))";
export const PLATE = "var(--hairline-plate, rgba(255,255,255,0.72))";
export const ACCENT = "var(--art-accent, #4767e6)";
export const ALERT = "var(--art-alert, #e5484d)";
export const MONO = "var(--font-jetbrains), ui-monospace, monospace";

const BASE_CSS = `
.pa-fig .tb { transform-box: fill-box; transform-origin: center; }
.pa-fig .tl { transform-box: fill-box; transform-origin: left center; }
.pa-fig .tbot { transform-box: fill-box; transform-origin: center bottom; }
.pa-fig[data-paused] * { animation-play-state: paused !important; }
@media (prefers-reduced-motion: reduce) { .pa-fig * { animation: none !important; } }
`;

export function Figure({
  play,
  label,
  css,
  children,
}: {
  play: boolean;
  label: string;
  css: string;
  children: ReactNode;
}) {
  return (
    <div
      className="pa-fig w-full h-full max-w-[268px] max-h-[200px] mx-auto"
      data-paused={play ? undefined : ""}
      role="img"
      aria-label={label}
    >
      <svg
        viewBox="0 0 240 180"
        className="w-full h-full overflow-visible"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {children}
      </svg>
      <style>{BASE_CSS + css}</style>
    </div>
  );
}
