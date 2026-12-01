"use client";

import type { Project } from "@/lib/data/projects";
import { Hub, Phosphor, Riffle, Terrain } from "@lucasmarkes/hairline/react";

const FIGURE_LABELS: Record<Project["categoryType"], string> = {
  "full-stack": "Search Re-Ranker — interactive ranking cards",
  kubernetes: "CorteX — self-healing microservice cluster hub",
  geospatial: "Surge Engine — spatial demand terrain grid",
  "machine-learning": "Harmonix — engine vibration & spectral telemetry matrix",
};

export function ProjectAnimation({
  category,
  play = true,
  intensity = 0.72,
}: {
  category: Project["categoryType"];
  play?: boolean;
  intensity?: number;
}) {
  const shared = {
    theme: "light" as const,
    play,
    intensity,
    label: FIGURE_LABELS[category],
    className: "w-full h-full max-w-[216px] max-h-[172px] mx-auto",
  };

  if (category === "full-stack") return <Riffle {...shared} />;
  if (category === "kubernetes") return <Hub {...shared} />;
  if (category === "geospatial") return <Terrain {...shared} />;
  return <Phosphor {...shared} />;
}
