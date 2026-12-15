"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useIsDark } from "@/components/nature/NatureThemeContext";
import type { Project } from "@/lib/data/projects";

interface ProjectCardProps {
  project: Project;
  onCardClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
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
}

const CARD_THEMES: Record<string, CardTheme> = {
  "search-reranker": {
    topRgb: [232, 246, 241],
    bottomRgb: [208, 236, 226],
    glowRgb: [152, 224, 198],
  },
  tessera: {
    topRgb: [254, 247, 228],
    bottomRgb: [248, 229, 184],
    glowRgb: [252, 220, 150],
  },
  "surge-engine": {
    topRgb: [242, 233, 251],
    bottomRgb: [223, 206, 244],
    glowRgb: [206, 174, 242],
  },
  harmonix: {
    topRgb: [252, 237, 232],
    bottomRgb: [244, 214, 204],
    glowRgb: [246, 184, 158],
  },
};

/** The same four hues after dark */
const NIGHT_CARD_THEMES: Record<string, CardTheme> = {
  "search-reranker": {
    topRgb: [20, 44, 50],
    bottomRgb: [26, 66, 66],
    glowRgb: [58, 128, 114],
  },
  tessera: {
    topRgb: [44, 38, 38],
    bottomRgb: [78, 60, 38],
    glowRgb: [150, 110, 56],
  },
  "surge-engine": {
    topRgb: [34, 30, 62],
    bottomRgb: [54, 42, 92],
    glowRgb: [104, 78, 160],
  },
  harmonix: {
    topRgb: [48, 32, 44],
    bottomRgb: [82, 46, 50],
    glowRgb: [156, 84, 72],
  },
};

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

export function ProjectCard({ project, onCardClick }: ProjectCardProps) {
  const themes = useIsDark() ? NIGHT_CARD_THEMES : CARD_THEMES;
  const theme = themes[project.slug] ?? themes.tessera;

  return (
    <article data-wildlife-obstacle className="w-full select-none">
      <Link
        href={`/work/${project.slug}`}
        onClick={onCardClick}
        draggable={false}
        className="group flex flex-col rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700"
      >
        <div className="relative aspect-[400/236] w-full overflow-hidden rounded-3xl">
          <PixelCardBackdrop theme={theme} />

          {/* Cut off by the panel edge; .project-shot rises when its slide is raised */}
          {project.media && (
            <div className="project-shot absolute inset-x-[6%] top-[10%] aspect-[16/10] overflow-hidden rounded-[8px]">
              <Image
                src={project.media.src}
                alt={project.media.alt}
                fill
                sizes="(min-width: 640px) 352px, 252px"
                draggable={false}
                className="object-cover object-top"
              />
            </div>
          )}
        </div>

        {/* Caption on the paper below the panel */}
        <div className="pt-4 px-0.5">
          <h3 className="mb-1 text-base font-medium leading-6 text-slate-900 night:text-slate-100">
            {project.title}
          </h3>
          <p className="text-sm leading-5 text-slate-600 night:text-slate-300 line-clamp-2 min-h-[2.65em]">
            {project.hook}
          </p>

          <span className="mt-2 inline-flex items-center gap-0.5 text-[13px] font-medium text-blue-700 transition-colors group-hover:text-blue-800 night:text-blue-300 night:group-hover:text-blue-200">
            <span>Read more</span>
            <ChevronRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </span>
        </div>
      </Link>
    </article>
  );
}
