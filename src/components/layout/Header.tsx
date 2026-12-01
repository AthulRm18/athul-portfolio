"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { NatureControls } from "@/components/nature/NatureControls";

const navItems = [
  { href: "/#about", label: "About" },
  { href: "/#work", label: "Projects" },
  { href: "/#contact", label: "Contact" },
];

const AM_BAYER = [
  0 / 16, 8 / 16, 2 / 16, 10 / 16,
  12 / 16, 4 / 16, 14 / 16, 6 / 16,
  3 / 16, 11 / 16, 1 / 16, 9 / 16,
  15 / 16, 7 / 16, 13 / 16, 5 / 16,
];

const AM_SEGMENTS: { ax: number; ay: number; bx: number; by: number; start: number; span: number }[] = [
  { ax: 12, ay: 82, bx: 28, by: 22, start: 0.0, span: 0.28 },
  { ax: 28, ay: 22, bx: 60, by: 82, start: 0.28, span: 0.28 },
  { ax: 19, ay: 56, bx: 70, by: 14, start: 0.56, span: 0.22 },
  { ax: 70, ay: 14, bx: 94, by: 82, start: 0.78, span: 0.22 },
];

const AM_GRID_W = 44;
const AM_GRID_H = 38;

interface LogoPixel {
  x: number;
  y: number;
  opacity: number;
  delay: number;
}

const PIXEL_LOGO_CELLS: LogoPixel[] = (() => {
  const cells: LogoPixel[] = [];
  for (let row = 0; row < AM_GRID_H; row++) {
    const sy = ((row + 0.5) / AM_GRID_H) * 94;
    for (let col = 0; col < AM_GRID_W; col++) {
      const sx = ((col + 0.5) / AM_GRID_W) * 106;
      let bestDist = Infinity;
      let bestOrder = 0;

      for (const seg of AM_SEGMENTS) {
        const vx = seg.bx - seg.ax;
        const vy = seg.by - seg.ay;
        const lenSq = vx * vx + vy * vy;
        const t = Math.max(0, Math.min(1, ((sx - seg.ax) * vx + (sy - seg.ay) * vy) / lenSq));
        const dist = Math.hypot(sx - (seg.ax + t * vx), sy - (seg.ay + t * vy));
        if (dist < bestDist) {
          bestDist = dist;
          bestOrder = seg.start + t * seg.span;
        }
      }

      if (bestDist <= 2.35) {
        cells.push({
          x: col,
          y: row,
          opacity: 0.98,
          delay: 0.05 + bestOrder * 0.65,
        });
      } else if (bestDist <= 3.45) {
        const bayer = AM_BAYER[(row & 3) * 4 + (col & 3)];
        const falloff = 1 - (bestDist - 2.35) / 1.1;
        if (falloff > bayer) {
          cells.push({
            x: col,
            y: row,
            opacity: 0.36,
            delay: 0.05 + bestOrder * 0.65 + 0.03,
          });
        }
      }
    }
  }
  return cells;
})();

function BrandSignatureLogo() {
  const prefersReduced = useReducedMotion();

  return (
    <svg
      viewBox={`0 0 ${AM_GRID_W} ${AM_GRID_H}`}
      fill="none"
      shapeRendering="crispEdges"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="h-7 w-auto sm:h-8 text-[var(--sky-fg)] transition-colors duration-300"
    >
      {PIXEL_LOGO_CELLS.map((cell) => (
        <motion.rect
          key={`${cell.x}-${cell.y}`}
          x={cell.x}
          y={cell.y}
          width={1}
          height={1}
          fill="currentColor"
          initial={prefersReduced ? { opacity: cell.opacity } : { opacity: 0 }}
          animate={{ opacity: cell.opacity }}
          transition={
            prefersReduced
              ? { duration: 0 }
              : { duration: 0.05, delay: cell.delay, ease: "linear" }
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
    <motion.header className="fixed top-0 left-0 right-0 z-50">
      <motion.div
        style={{
          opacity: bgOpacity,
          ...(nature
            ? {
                WebkitMaskImage:
                  "linear-gradient(to bottom, rgba(0,0,0,1) 58%, rgba(0,0,0,0) 100%)",
                maskImage:
                  "linear-gradient(to bottom, rgba(0,0,0,1) 58%, rgba(0,0,0,0) 100%)",
              }
            : {}),
        }}
        className={
          nature
            ? "absolute inset-x-0 top-0 -bottom-5 bg-[var(--sky-header)] backdrop-blur-md pointer-events-none will-change-[opacity] transition-colors duration-500"
            : "absolute inset-0 bg-bg/80 backdrop-blur-md border-b border-border pointer-events-none will-change-[opacity]"
        }
      />
      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 md:px-8 pt-4 sm:pt-6 pb-4 sm:pb-5">
        <div className="flex items-center justify-between gap-2 sm:gap-6">
          <Link
            href="/"
            aria-label="Athul R Mohan — Home"
            className="flex items-center shrink-0 hover:opacity-80 transition-opacity"
          >
            {nature ? (
              <BrandSignatureLogo />
            ) : (
              <span className="text-sm font-medium tracking-tight text-fg hover:text-accent transition-colors shrink-0">
                Athul R Mohan
              </span>
            )}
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

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {nature && <NatureControls />}
          </div>
        </div>
      </div>
    </motion.header>
  );
}
