"use client";

import type { CSSProperties } from "react";
import { NatureThemeProvider, useNatureTheme } from "./NatureThemeContext";
import { NatureScene } from "./NatureScene";
import { BirdsLayer } from "./BirdsLayer";
import { Header } from "@/components/layout/Header";
import { MobileNav } from "@/components/layout/MobileNav";

function NatureSurface({ children }: { children: React.ReactNode }) {
  const { atmosphere } = useNatureTheme();

  return (
    <div
      style={atmosphere.cssVars as CSSProperties}
      className="sky-surface relative min-h-screen overflow-x-clip transition-colors duration-500"
    >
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
