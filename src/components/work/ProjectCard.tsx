"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Project } from "@/lib/data/projects";
import { ProjectMedia } from "@/components/work/ProjectMedia";

interface ProjectCardProps {
  project: Project;
  onCardClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  play?: boolean;
}

const BAYER_4X4 = [
  0 / 16, 8 / 16, 2 / 16, 10 / 16,
  12 / 16, 4 / 16, 14 / 16, 6 / 16,
  3 / 16, 11 / 16, 1 / 16, 9 / 16,
  15 / 16, 7 / 16, 13 / 16, 5 / 16,
];

interface CardTheme {
  topRgb: [number, number, number];
  bottomRgb: [number, number, number];
  glowRgb: [number, number, number];
  ink: string;
  inkMuted: string;
  inkDim: string;
  border: string;
  chip: string;
  scrim: string;
  accent: string;
}

const CARD_THEMES: Record<string, CardTheme> = {
  "search-reranker": {
    topRgb: [232, 246, 241],
    bottomRgb: [208, 236, 226],
    glowRgb: [152, 224, 198],
    ink: "#0f2e25",
    inkMuted: "rgba(15, 46, 37, 0.78)",
    inkDim: "rgba(15, 46, 37, 0.56)",
    border: "rgba(15, 46, 37, 0.14)",
    chip: "rgba(255, 255, 255, 0.56)",
    scrim: "linear-gradient(to top, rgba(138, 206, 182, 0.78) 0%, rgba(164, 220, 200, 0.30) 52%, transparent 100%)",
    accent: "#1f9d74",
  },
  cortex: {
    topRgb: [232, 238, 252],
    bottomRgb: [208, 220, 248],
    glowRgb: [164, 186, 248],
    ink: "#162044",
    inkMuted: "rgba(22, 32, 68, 0.78)",
    inkDim: "rgba(22, 32, 68, 0.56)",
    border: "rgba(22, 32, 68, 0.14)",
    chip: "rgba(255, 255, 255, 0.56)",
    scrim: "linear-gradient(to top, rgba(150, 174, 238, 0.78) 0%, rgba(176, 194, 244, 0.30) 52%, transparent 100%)",
    accent: "#4767e6",
  },
  "surge-engine": {
    topRgb: [242, 233, 251],
    bottomRgb: [223, 206, 244],
    glowRgb: [206, 174, 242],
    ink: "#2b1944",
    inkMuted: "rgba(43, 25, 68, 0.78)",
    inkDim: "rgba(43, 25, 68, 0.56)",
    border: "rgba(43, 25, 68, 0.14)",
    chip: "rgba(255, 255, 255, 0.56)",
    scrim: "linear-gradient(to top, rgba(176, 146, 220, 0.78) 0%, rgba(196, 172, 232, 0.30) 52%, transparent 100%)",
    accent: "#8b5bd8",
  },
  harmonix: {
    topRgb: [252, 237, 232],
    bottomRgb: [244, 214, 204],
    glowRgb: [246, 184, 158],
    ink: "#3b1812",
    inkMuted: "rgba(59, 24, 18, 0.78)",
    inkDim: "rgba(59, 24, 18, 0.56)",
    border: "rgba(59, 24, 18, 0.14)",
    chip: "rgba(255, 255, 255, 0.56)",
    scrim: "linear-gradient(to top, rgba(226, 166, 146, 0.78) 0%, rgba(236, 188, 172, 0.30) 52%, transparent 100%)",
    accent: "#e0603f",
  },
};

const DEFAULT_THEME: CardTheme = CARD_THEMES.cortex;

function PixelCardBackdrop({ theme }: { theme: CardTheme }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const gw = 68;
    const gh = 68;
    canvas.width = gw;
    canvas.height = gh;
    const img = ctx.createImageData(gw, gh);
    const data = img.data;

    for (let py = 0; py < gh; py++) {
      const ny = py / (gh - 1);
      for (let px = 0; px < gw; px++) {
        const nx = px / (gw - 1);
        const bayer = BAYER_4X4[(py & 3) * 4 + (px & 3)];

        // Subtle Bayer-quantized sky wash + soft pastel bloom matching Hero dither
        const vQuant = Math.min(1, Math.floor(ny * 8 + bayer) / 8);
        const dx = nx - 0.5;
        const dy = ny - 0.4;
        const radial = Math.max(0, 1 - Math.hypot(dx, dy) / 0.58);
        const glowStep = Math.floor(radial * radial * 5 + bayer) / 5;
        const glowMix = glowStep * 0.36;

        const r =
          theme.topRgb[0] + (theme.bottomRgb[0] - theme.topRgb[0]) * vQuant;
        const g =
          theme.topRgb[1] + (theme.bottomRgb[1] - theme.topRgb[1]) * vQuant;
        const b =
          theme.topRgb[2] + (theme.bottomRgb[2] - theme.topRgb[2]) * vQuant;

        const idx = (py * gw + px) * 4;
        data[idx] = Math.round(r + (theme.glowRgb[0] - r) * glowMix);
        data[idx + 1] = Math.round(g + (theme.glowRgb[1] - g) * glowMix);
        data[idx + 2] = Math.round(b + (theme.glowRgb[2] - b) * glowMix);
        data[idx + 3] = 255;
      }
    }

    ctx.putImageData(img, 0, 0);
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{ imageRendering: "pixelated" }}
    />
  );
}

export function ProjectCard({ project, onCardClick, play = true }: ProjectCardProps) {
  const theme = CARD_THEMES[project.slug] ?? DEFAULT_THEME;
  const artVars = {
    "--sky-fg": theme.ink,
    "--sky-muted": theme.inkMuted,
    "--sky-dim": theme.inkDim,
    "--sky-border": theme.border,
    "--sky-chip": theme.chip,
    "--hairline-plate": "rgba(255, 255, 255, 0.72)",
    "--hairline-hi": theme.ink,
    "--hairline-edge": theme.inkMuted,
    "--hairline-mid": theme.inkDim,
    "--hairline-lo": theme.border,
    "--hairline-stroke": "1.15",
    "--art-accent": theme.accent,
    "--art-alert": "#e5484d",
  } as CSSProperties;

  return (
    <article data-wildlife-obstacle className="w-full select-none">
      <Link
        href={`/work/${project.slug}`}
        onClick={onCardClick}
        draggable={false}
        className="group flex flex-col focus-visible:outline-none"
      >
        {/* Top soft pastel rounded artwork frame with subtle Bayer pixel shading */}
        <div
          style={artVars}
          className="relative h-[248px] sm:h-[268px] w-full overflow-hidden rounded-2xl border border-slate-900/[0.06] shadow-[0_10px_28px_rgba(15,23,42,0.06)] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1 group-hover:shadow-[0_16px_36px_rgba(15,23,42,0.10)]"
        >
          <PixelCardBackdrop theme={theme} />

          {/* Centered SaaS isometric Hairline visual clearing bottom title bar */}
          <div className="relative h-full w-full pb-12">
            <ProjectMedia
              project={project}
              pauseUntilHover
              play={play}
              className="h-full w-full"
            />
          </div>

          {/* Smooth bottom-to-top darker tonal gradient + crisp dark title */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28"
            style={{ background: theme.scrim }}
          />
          <div className="absolute inset-x-0 bottom-0 px-4 pb-4">
            <h3
              className="text-[18px] sm:text-[19px] font-semibold tracking-[-0.02em] leading-tight"
              style={{ color: theme.ink }}
            >
              {project.title}
            </h3>
          </div>
        </div>

        {/* Clean caption & inline link on white paper below artwork */}
        <div className="pt-3.5 px-0.5">
          <p className="text-[13.5px] leading-[1.52] text-slate-600 line-clamp-2 min-h-[2.65em]">
            {project.hook}
          </p>

          <span className="mt-2 inline-flex items-center gap-0.5 text-[13px] font-medium text-blue-700 transition-colors group-hover:text-blue-800">
            <span>Read more</span>
            <ChevronRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </span>
        </div>
      </Link>
    </article>
  );
}
