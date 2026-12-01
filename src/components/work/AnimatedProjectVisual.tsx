"use client";

import type { Project } from "@/lib/data/projects";
import { ProjectAnimation } from "./animations/index";

export function AnimatedProjectVisual({
  category,
  play = true,
}: {
  category: Project["categoryType"];
  play?: boolean;
}) {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center px-3 pt-3"
      aria-hidden
    >
      <ProjectAnimation category={category} play={play} />
    </div>
  );
}
