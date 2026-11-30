"use client";

import type { CSSProperties } from "react";

export type PixelBirdSize = 16 | 32 | 48 | 64;

export type BirdColorKey = "O" | "C" | "L" | "B" | "S" | "W" | "Y";

export interface BirdPalette {
  /** Body feather tone (#ff7a3d default). */
  O: string;
  /** Cream belly & throat tone (#ffe2b8 default). */
  C: string;
  /** Lighter wing tone (#ffb347 default). */
  L: string;
  /** Selective 1px dark brown-orange edge around orange body/wing (#8a3a1e default). */
  B: string;
  /** Selective 1px soft brown edge around cream belly (#b89a78 default). */
  S: string;
  /** White eye highlight (#ffffff default). */
  W: string;
  /** Beak / 1px leg tone (#ffd23f default). */
  Y: string;
}

export const DEFAULT_BIRD_PALETTE: BirdPalette = {
  O: "#ff7a3d",
  C: "#ffe2b8",
  L: "#ffb347",
  B: "#8a3a1e",
  S: "#b89a78",
  W: "#ffffff",
  Y: "#ffd23f",
};

export interface PixelBirdProps {
  /** Render width in multiples of 16px so every pixel maps crisply. Defaults to 32. */
  size?: PixelBirdSize;
  /** Sprite naturally faces right; set false to flip with scaleX(-1). */
  facingRight?: boolean;
  /** Vertical velocity tilt in degrees (-10 to +10). */
  tiltDeg?: number;
  /** Full 4-frame wingbeat duration in ms (380-520ms). */
  flapDurationMs?: number;
  /** Negative animation delay in ms so flock wingbeats stay desynchronized. */
  flapDelayMs?: number;
  /** Holds the wing layer in the mid glide pose when true. */
  isGliding?: boolean;
  /** Shows the folded resting wing and extended 1px pixel legs when true. */
  isPerched?: boolean;
  /** Brief resting eye blink while perched. */
  isBlinking?: boolean;
  /** Optional time-of-day atmospheric color overrides. */
  palette?: Partial<BirdPalette>;
  /** Subtle distance opacity. */
  opacity?: number;
  className?: string;
}

interface MergedRect {
  x: number;
  y: number;
  w: number;
  h: number;
  colorKey: BirdColorKey;
}

// Slim, streamlined 16x14 bird body (facing right):
// - No outline along top edge so crown, back & beak blend naturally into sky
// - Strictly 1px selective outline beneath orange body (B = #8a3a1e) and cream belly (S = #b89a78)
// - 1px thin tail at row 6 and slender horizontal torso (rows 6-8)
const BODY_GRID: readonly string[] = [
  "................",
  "................",
  "................",
  "................",
  ".........OOO....",
  "........OOOWO...",
  ".OOOOOOOOOOCCYY.",
  ".BBBBBOOOCCCCB..",
  "......BBBSSSS...",
  "................",
  "................",
  "................",
  "................",
  "................",
];

// Sharper, unmistakable wing silhouettes (#ffb347 / #1e2430 = L, #8a3a1e / #12161f = B)
// cleanly separated from the torso so they read crisp at 100% viewing distance.
const WING_UP_GRID: readonly string[] = [
  "..LL............",
  "..LLL...........",
  "...LLLB.........",
  "....LLLB........",
  ".....LLLB.......",
  ".....LLLB.......",
  "......BBBB......",
  "................",
  "................",
  "................",
  "................",
  "................",
  "................",
  "................",
];

const WING_MID_GRID: readonly string[] = [
  "................",
  "................",
  "................",
  "..LLL...........",
  "...LLLLB........",
  "....LLLLB.......",
  ".....LLLLB......",
  ".......BBB......",
  "................",
  "................",
  "................",
  "................",
  "................",
  "................",
];

const WING_DOWN_GRID: readonly string[] = [
  "................",
  "................",
  "................",
  "................",
  "................",
  "................",
  "......LLL.......",
  ".....LLLLB......",
  "....LLLLB.......",
  "....LLLB........",
  "...LLLB.........",
  "...LLB..........",
  "..LB............",
  "...B............",
];

// Snug folded light-orange wing + crisp 1px thin legs/feet when perched on the cursor.
const WING_PERCHED_GRID: readonly string[] = [
  "................",
  "................",
  "................",
  "................",
  "................",
  "................",
  "......LLL.......",
  ".....LLLLB......",
  "......BBBB......",
  ".......Y..Y.....",
  ".......YY.YY....",
  "................",
  "................",
  "................",
];

/** Merge adjacent horizontal runs of the same color into single SVG <rect>s. */
function compileGridRects(grid: readonly string[]): MergedRect[] {
  const rects: MergedRect[] = [];
  for (let y = 0; y < grid.length; y++) {
    const row = grid[y];
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === "." || !(ch in DEFAULT_BIRD_PALETTE)) {
        x++;
        continue;
      }
      let end = x + 1;
      while (end < row.length && row[end] === ch) {
        end++;
      }
      rects.push({
        x,
        y,
        w: end - x,
        h: 1,
        colorKey: ch as BirdColorKey,
      });
      x = end;
    }
  }
  return rects;
}

const BODY_RECTS = compileGridRects(BODY_GRID);
const WING_UP_RECTS = compileGridRects(WING_UP_GRID);
const WING_MID_RECTS = compileGridRects(WING_MID_GRID);
const WING_DOWN_RECTS = compileGridRects(WING_DOWN_GRID);
const WING_PERCHED_RECTS = compileGridRects(WING_PERCHED_GRID);

function renderRects(rects: readonly MergedRect[], colors: BirdPalette) {
  return rects.map((r, i) => (
    <rect
      key={i}
      x={r.x}
      y={r.y}
      width={r.w}
      height={r.h}
      fill={colors[r.colorKey]}
    />
  ));
}

export function PixelBird({
  size = 32,
  facingRight = true,
  tiltDeg = 0,
  flapDurationMs = 440,
  flapDelayMs = 0,
  isGliding = false,
  isPerched = false,
  isBlinking = false,
  palette,
  opacity = 1,
  className,
}: PixelBirdProps) {
  const colors: BirdPalette = palette
    ? { ...DEFAULT_BIRD_PALETTE, ...palette }
    : DEFAULT_BIRD_PALETTE;

  const width = size;
  const height = (size * 14) / 16;

  const animStyle: CSSProperties = {
    animationDuration: `${flapDurationMs}ms`,
    animationDelay: `${flapDelayMs}ms`,
  };

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 16 14"
      shapeRendering="crispEdges"
      overflow="visible"
      aria-hidden="true"
      className={className}
      style={{
        display: "block",
        background: "transparent",
        overflow: "visible",
        opacity,
        transformOrigin: "center",
        transform: `scaleX(${facingRight ? 1 : -1}) rotate(${tiltDeg.toFixed(1)}deg)`,
      }}
    >
      <g>{renderRects(BODY_RECTS, colors)}</g>
      {isBlinking && <rect x={12} y={5} width={1} height={1} fill={colors.O} />}
      {isPerched ? (
        <g>{renderRects(WING_PERCHED_RECTS, colors)}</g>
      ) : isGliding ? (
        <g>{renderRects(WING_MID_RECTS, colors)}</g>
      ) : (
        <g>
          <g className="bird-wing-up" style={animStyle}>
            {renderRects(WING_UP_RECTS, colors)}
          </g>
          <g className="bird-wing-mid" style={animStyle}>
            {renderRects(WING_MID_RECTS, colors)}
          </g>
          <g className="bird-wing-down" style={animStyle}>
            {renderRects(WING_DOWN_RECTS, colors)}
          </g>
        </g>
      )}
    </svg>
  );
}
