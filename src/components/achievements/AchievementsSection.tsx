"use client";

import FadeContent from "@/components/ui/FadeContent";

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
      className="pt-16 sm:pt-24 scroll-mt-[var(--frame-header)]"
    >
      <div>
        <FadeContent
          duration={0.5}
          ease="power2.out"
          initialOpacity={0}
          threshold={0.06}
        >
          <div data-wildlife-obstacle className="mb-10 sm:mb-14 w-fit">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-medium tracking-[-0.02em] text-[var(--sky-fg)]">
              Achievements
            </h2>
          </div>
        </FadeContent>

        <FadeContent
          duration={0.5}
          stagger={0.1}
          staggerFrom="start"
          ease="power2.out"
          initialOpacity={0}
          threshold={0.06}
          data-wildlife-obstacle
        >
          {achievements.map((item) => (
            <div
              key={`${item.placement}-${item.event}`}
              className="frame-row grid grid-cols-[1fr_auto] gap-x-8 gap-y-3 py-6 sm:py-8 md:grid-cols-[12rem_1fr_auto]"
            >
              <p className="flex items-center gap-2.5 self-start text-base font-medium leading-6 text-[var(--sky-fg)]">
                <PixelGridIcon
                  rows={item.isFirstPlace ? TROPHY_ROWS : MEDAL_ROWS}
                  viewBox="0 0 16 16"
                  className="w-5 h-5 shrink-0"
                />
                {item.placement}
              </p>

              <div className="order-last col-span-2 md:order-none md:col-span-1">
                <h3 className="text-base font-medium leading-6 text-[var(--sky-fg)]">
                  {item.event}
                </h3>
                <p className="mt-1.5 max-w-[64ch] text-sm leading-relaxed text-[var(--sky-muted)]">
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

              <span className="text-sm leading-6 text-[var(--sky-dim)] tabular-nums">
                {item.year}
              </span>
            </div>
          ))}
        </FadeContent>
      </div>
    </section>
  );
}
