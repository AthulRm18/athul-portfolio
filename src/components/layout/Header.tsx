"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import Link from "next/link";
import { NatureControls } from "@/components/nature/NatureControls";
import { FrameRails, FrameRule } from "@/components/layout/PageFrame";

const navItems = [
  { href: "/#about", label: "About" },
  { href: "/#work", label: "Projects" },
  { href: "/#contact", label: "Contact" },
];

/** The AM signature as two joined peaks, on a pixel grid */
const LOGO_ROWS = [
  "..............###......",
  "....##......#####......",
  "...####....#######.....",
  "...####..#####.###.....",
  "...#########...####....",
  "...##..#####....###....",
  "..###..####.....###....",
  "..#########......###...",
  "..#########......###...",
  ".####...####......###..",
  ".###.....###......###..",
  ".###.....####.....####.",
  "###.......###......###.",
  "###.......####.....####",
  "###........###......###",
];
/** Night sky down to sunset, blended with the same Bayer dither as the hero */
/** The night versions are in globals.css, since navy would vanish on dark paper */
const LOGO_SKY = [
  "var(--logo-1, #1b3766)",
  "var(--logo-2, #3d66a6)",
  "var(--logo-3, #b0849f)",
  "var(--logo-4, #ea9a6c)",
];
const LOGO_BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** Same values as the night logo in globals.css */
const NIGHT_LOGO = {
  "--logo-1": "#6f95d6",
  "--logo-2": "#8fb0e6",
  "--logo-3": "#d0a3bd",
  "--logo-4": "#f2a87c",
} as React.CSSProperties;

function logoColor(x: number, y: number) {
  const t = (y / (LOGO_ROWS.length - 1)) * (LOGO_SKY.length - 1);
  const band = Math.min(Math.floor(t), LOGO_SKY.length - 2);
  const mix = t - band;
  const threshold = (LOGO_BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  return LOGO_SKY[mix > threshold ? band + 1 : band];
}

const LOGO_CELLS = LOGO_ROWS.flatMap((row, y) =>
  [...row].flatMap((cell, x) =>
    cell === "#" ? [{ x, y, fill: logoColor(x, y) }] : [],
  ),
);

function BrandSignatureLogo() {
  const prefersReduced = useReducedMotion();

  return (
    <svg
      viewBox={`0 0 ${LOGO_ROWS[0].length} ${LOGO_ROWS.length}`}
      shapeRendering="crispEdges"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="h-[30px] w-[46px]"
    >
      {LOGO_CELLS.map(({ x, y, fill }) => (
        <motion.rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width={1}
          height={1}
          fill={fill}
          initial={{ opacity: prefersReduced ? 1 : 0 }}
          animate={{ opacity: 1 }}
          transition={
            prefersReduced
              ? { duration: 0 }
              : {
                  duration: 0.05,
                  delay: 0.05 + x * 0.025 + y * 0.01,
                  ease: "linear",
                }
          }
        />
      ))}
    </svg>
  );
}

export function Header({ nature = false }: { nature?: boolean }) {
  const { scrollY } = useScroll();
  const bgOpacity = useTransform(scrollY, [0, 40], [0, 1]);

  return (
    <motion.header
      className={`fixed top-0 left-0 right-0 z-50${nature ? " middle-paper-theme sky-paper" : ""}`}
      // Project pages are black, so the logo takes its night colours there
      style={nature ? undefined : NIGHT_LOGO}
    >
      {nature ? (
        <FrameRails />
      ) : (
        <motion.div
          style={{ opacity: bgOpacity }}
          className="absolute inset-0 bg-bg/80 backdrop-blur-md border-b border-border pointer-events-none will-change-[opacity]"
        />
      )}
      <div
        className={
          nature
            ? "frame-column relative z-[4]"
            : "relative max-w-6xl mx-auto px-6 md:px-8 pt-4 sm:pt-6 pb-4 sm:pb-5"
        }
      >
        <div
          className={`flex items-center justify-between gap-2 sm:gap-6${
            nature ? " h-[var(--frame-header)]" : ""
          }`}
        >
          <div className="flex items-center gap-8 lg:gap-10">
            <Link
              href="/"
              aria-label="Athul R Mohan — Home"
              className="flex items-center shrink-0 hover:opacity-80 transition-opacity"
            >
              <BrandSignatureLogo />
            </Link>

            <nav
              className={
                nature
                  ? "hidden sm:flex items-center gap-8 text-[13px] text-[var(--sky-muted)]"
                  : "hidden sm:flex items-center gap-8 text-[13px] text-muted"
              }
              aria-label="Primary"
            >
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={
                    nature
                      ? "link-underline hover:text-[var(--sky-fg)] transition-colors duration-300"
                      : "link-underline hover:text-fg transition-colors duration-300"
                  }
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {nature && <NatureControls />}
          </div>
        </div>
      </div>
      {nature && <FrameRule />}
    </motion.header>
  );
}
