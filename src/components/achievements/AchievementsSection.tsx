"use client";

import FadeContent from "@/components/ui/FadeContent";
import { SectionSkyGlow } from "@/components/nature/SectionSkyGlow";

interface Achievement {
  placement: string;
  event: string;
  year: string;
  description: string;
  repoUrl: string;
  repoLabel: string;
  isFirstPlace?: boolean;
}

const achievements: Achievement[] = [
  {
    placement: "1st Place",
    event: "Google Cloud Code for Communities, Edition 2",
    year: "2026",
    description:
      "Built AirGrid (Team Infinite Loops), hyperlocal pollution intelligence fusing citizen reports, satellite aerosol anomalies, and ground sensors.",
    repoUrl: "https://github.com/AthulRm18/airgrid",
    repoLabel: "AirGrid",
    isFirstPlace: true,
  },
  {
    placement: "Finalist",
    event: "Honeywell Technologies Hackathon",
    year: "2026",
    description:
      "Built Harmonix for predictive engine diagnostics and powertrain fault optimization using multivariable sensor data.",
    repoUrl: "https://github.com/AthulRm18/Harmonix",
    repoLabel: "Harmonix",
  },
  {
    placement: "Finalist",
    event: "TechSolstice Hackathon, MAHE Bengaluru",
    year: "2025",
    description:
      "Built CorteX, an autonomous Kubernetes chaos engineering and self-healing platform with sub-15s ML recovery.",
    repoUrl:
      "https://github.com/Floccinauci-nihilipilification/Self_healing_optimizer",
    repoLabel: "CorteX",
  },
];

// Crisp 16x16 pixel trophy matching user's 1st Place sprite
const TROPHY_ROWS = [
  "................",
  "...GGGGAAAAA....",
  ".G..GYYGGAA..A..",
  "G.AAGYYGGAA.AA.G",
  "G...GYYGGAA....G",
  "G...GYYGGAA....G",
  ".G..GYYGGAA...G.",
  "..G..YYGGA...G..",
  "...AAAYGGAAAA...",
  "....GGYGGAA.....",
  ".....GGYAA......",
  "......GGA.......",
  "......GGA.......",
  "......GGA.......",
  ".....GGYAA......",
  "....GGYGGAA.....",
];

// Crisp 16x16 pixel star medal with red ribbon matching user's Finalist sprite
const MEDAL_ROWS = [
  "....AAAAAAAA....",
  "..GGYYYYGGGGAA..",
  ".GGYYGGGGGGGGAA.",
  ".GYGGGGWWGGGGAA.",
  "GGGGGGWWWWGGGGAA",
  "GGGWWWWWWWWWWAAA",
  "GGGGWWWWWWWWGGAA",
  "GGGGGWWWWWWGGGAA",
  "GGGGGWWAAWWGGGAA",
  ".GGGGWWAAWWGGAA.",
  ".AAGGGGGGGGGGAA.",
  "..AAAGGGGGAAAA..",
  "....DDDDDDDD....",
  "....DRRRRRRD....",
  "....DRR..RRD....",
  "....D......D....",
];

const PIXEL_PALETTE: Record<string, string> = {
  W: "#FFF6BD",
  Y: "#FFD800",
  G: "#FFB300",
  A: "#FF8F00",
  R: "#EF4444",
  D: "#B91C1C",
};

function PixelGridIcon({
  rows,
  viewBox,
  className = "w-5 h-5",
}: {
  rows: string[];
  viewBox: string;
  className?: string;
}) {
  return (
    <svg
      viewBox={viewBox}
      shapeRendering="crispEdges"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      {rows.flatMap((row, y) =>
        row.split("").map((ch, x) => {
          const fill = PIXEL_PALETTE[ch];
          if (!fill) return null;
          return (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width={1}
              height={1}
              fill={fill}
            />
          );
        })
      )}
    </svg>
  );
}

export function AchievementsSection() {
  return (
    <section
      id="achievements"
      className="pt-8 pb-[12vh] sm:pt-12 sm:pb-[14vh] scroll-mt-24"
    >
      <div className="max-w-4xl mx-auto">
        <FadeContent
          blur
          duration={0.95}
          ease="power2.out"
          initialOpacity={0}
          threshold={0.18}
        >
          <div data-wildlife-obstacle className="mb-7 sm:mb-9 w-fit">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[var(--sky-fg)]">
              Achievements
            </h2>
          </div>
        </FadeContent>

        <div className="relative">
          <SectionSkyGlow variant="mist" />
          <FadeContent
            blur
            duration={0.9}
            stagger={0.1}
            staggerFrom="start"
            ease="power2.out"
            initialOpacity={0}
            threshold={0.18}
            data-wildlife-obstacle
            className="relative z-10 w-full rounded-2xl bg-white/95 backdrop-blur-xl border border-slate-900/[0.07] shadow-[0_12px_36px_rgba(15,23,42,0.08)] divide-y divide-slate-900/[0.06]"
          >
            {achievements.map((item) => (
              <div
                key={`${item.placement}-${item.event}`}
                className="flex items-start gap-3 px-5 sm:px-7 py-5"
              >
                <span className="mt-0.5 shrink-0 inline-flex items-center justify-center w-5 h-5">
                  <PixelGridIcon
                    rows={item.isFirstPlace ? TROPHY_ROWS : MEDAL_ROWS}
                    viewBox="0 0 16 16"
                    className="w-5 h-5"
                  />
                </span>

                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-4">
                    <p className="text-[15px] sm:text-base leading-snug tracking-tight text-[var(--sky-fg)]">
                      <span className="font-semibold">{item.placement}</span>
                      <span className="mx-2 text-[var(--sky-dim)]">·</span>
                      <span className="text-[var(--sky-muted)]">{item.event}</span>
                    </p>

                    <span className="shrink-0 font-mono text-xs sm:text-[13px] text-[var(--sky-dim)] tabular-nums">
                      {item.year}
                    </span>
                  </div>

                  <p className="mt-1 text-[13.5px] sm:text-sm leading-relaxed text-[var(--sky-muted)]">
                    {item.description.split(item.repoLabel)[0]}
                    <a
                      href={item.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-[var(--sky-fg)] underline underline-offset-4 decoration-[var(--sky-border-strong)] hover:opacity-75 transition-opacity"
                    >
                      {item.repoLabel}
                    </a>
                    {item.description.split(item.repoLabel)[1]}
                  </p>
                </div>
              </div>
            ))}
          </FadeContent>
        </div>
      </div>
    </section>
  );
}
