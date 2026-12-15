"use client";

import type { Project } from "@/lib/data/projects";
import { SearchRankerFigure } from "./SearchRankerFigure";
import { CortexFigure } from "./CortexFigure";
import { SurgeFigure } from "./SurgeFigure";
import { HarmonixFigure } from "./HarmonixFigure";

const FIGURE_LABELS: Partial<Record<Project["categoryType"], string>> = {
  "full-stack": "Search Re-Ranker: a sponsored result sinks as a verified, trusted result rises to the top",
  kubernetes: "CorteX: a faulty pod is detected, evicted and replaced by the self-healing operator",
  geospatial: "Surge Engine: hex-grid demand forecast routing a driver to the next surge hotspot",
  "machine-learning": "Harmonix: vibration trace and FFT spectrum flagging a misfire harmonic",
};

export function ProjectAnimation({
  category,
  play = true,
}: {
  category: Project["categoryType"];
  play?: boolean;
}) {
  const props = { play, label: FIGURE_LABELS[category] ?? "" };

  if (category === "full-stack") return <SearchRankerFigure {...props} />;
  if (category === "kubernetes") return <CortexFigure {...props} />;
  if (category === "geospatial") return <SurgeFigure {...props} />;
  return <HarmonixFigure {...props} />;
}
