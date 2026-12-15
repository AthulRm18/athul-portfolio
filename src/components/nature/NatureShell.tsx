"use client";

import type { CSSProperties } from "react";
import dynamic from "next/dynamic";
import { NatureThemeProvider, useNatureTheme } from "./NatureThemeContext";
import { BirdsLayer } from "./BirdsLayer";
import { toCssRgb } from "./skyAtmosphere";
import { Header } from "@/components/layout/Header";
import { MobileNav } from "@/components/layout/MobileNav";

// The 3D library is the heaviest part of the site, so it loads after the text is on screen.
// A flat sky in the same colour stands in until then.
const NatureScene = dynamic(() => import("./NatureScene").then((m) => m.NatureScene), {
  ssr: false,
});

function NatureSurface({ children }: { children: React.ReactNode }) {
  const { atmosphere } = useNatureTheme();

  return (
    <div
      style={atmosphere.cssVars as CSSProperties}
      data-dark={atmosphere.isDayTextDark ? undefined : ""}
      className="sky-surface relative min-h-screen overflow-x-clip transition-colors duration-500"
    >
      <div aria-hidden className="sky-paper fixed inset-0 z-0" />
      <div
        aria-hidden
        className="sky-backdrop page-frame fixed inset-y-0 z-0"
        style={{ background: toCssRgb(atmosphere.tones.text) }}
      />
      <NatureScene />
      <BirdsLayer count={4} />
      <Header nature />
      <MobileNav nature />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

export function NatureShell({ children }: { children: React.ReactNode }) {
  return (
    <NatureThemeProvider>
      <NatureSurface>{children}</NatureSurface>
    </NatureThemeProvider>
  );
}
