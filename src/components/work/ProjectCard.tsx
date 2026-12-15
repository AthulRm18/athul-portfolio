"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useIsDark } from "@/components/nature/NatureThemeContext";
import { recentProjects, type Project } from "@/lib/data/projects";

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

/**
 * Each card is a different time of day, taken from the sky's own colours, so scrolling
 * the carousel walks from dawn to dusk. Cards take them in order, by their place in the list.
 */
const DAY_THEMES: CardTheme[] = [
  // Dawn
  { topRgb: [255, 241, 232], bottomRgb: [249, 214, 206], glowRgb: [247, 182, 170] },
  // Midday
  { topRgb: [234, 245, 254], bottomRgb: [201, 228, 252], glowRgb: [147, 204, 251] },
  // Golden hour
  { topRgb: [255, 247, 230], bottomRgb: [252, 229, 176], glowRgb: [245, 194, 130] },
  // Dusk
  { topRgb: [238, 236, 251], bottomRgb: [212, 212, 242], glowRgb: [165, 172, 226] },
];

/** The same four times of day, after dark */
const NIGHT_THEMES: CardTheme[] = [
  { topRgb: [50, 28, 38], bottomRgb: [86, 44, 56], glowRgb: [164, 86, 98] },
  { topRgb: [16, 32, 60], bottomRgb: [24, 52, 96], glowRgb: [58, 106, 178] },
  { topRgb: [48, 34, 18], bottomRgb: [86, 58, 22], glowRgb: [172, 116, 40] },
  { topRgb: [34, 30, 62], bottomRgb: [54, 42, 92], glowRgb: [104, 78, 160] },
];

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
  const themes = useIsDark() ? NIGHT_THEMES : DAY_THEMES;
  const place = recentProjects.findIndex((p) => p.slug === project.slug);
  const theme = themes[Math.max(0, place) % themes.length];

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
                className="object-cover object-top transition-[filter] duration-300 night:brightness-[0.8]"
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
