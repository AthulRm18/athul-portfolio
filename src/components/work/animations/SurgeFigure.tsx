"use client";

import { Figure, INK, MID, PLATE, ACCENT } from "./shared";

/** Surge Engine: demand glows in one area, then the forecast moves it to the next. */

const R = 15;
const W = R * Math.sqrt(3);
const ROWS = 5;
const COLS = 6;
const GRID_W = COLS * W + W / 2;
const GRID_H = (ROWS - 1) * R * 1.5 + 2 * R;
const X0 = 120 - GRID_W / 2 + W / 2;
const Y0 = 90 - GRID_H / 2 + R;

const HOT_A = { row: 3, col: 1 };
const HOT_B = { row: 1, col: 4 };

function center(row: number, col: number) {
  return { x: X0 + col * W + (row % 2 ? W / 2 : 0), y: Y0 + row * R * 1.5 };
}
function dist(r1: number, c1: number, r2: number, c2: number) {
  const q1 = c1 - (r1 - (r1 & 1)) / 2;
  const q2 = c2 - (r2 - (r2 & 1)) / 2;
  const dq = q1 - q2;
  const dr = r1 - r2;
  return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2;
}
function hex(cx: number, cy: number, r: number) {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");
}

const CELLS = Array.from({ length: ROWS * COLS }, (_, i) => {
  const row = Math.floor(i / COLS);
  const col = i % COLS;
  return {
    row,
    col,
    ...center(row, col),
    dA: dist(row, col, HOT_A.row, HOT_A.col),
    dB: dist(row, col, HOT_B.row, HOT_B.col),
  };
});
const PEAK = [0.55, 0.22];
const B = center(HOT_B.row, HOT_B.col);

const CSS = `
.sg-a{animation:sg-a 7s ease-in-out infinite both}
@keyframes sg-a{0%{opacity:0}12%,38%{opacity:1}55%,100%{opacity:0}}
.sg-b{animation:sg-b 7s ease-in-out infinite both}
@keyframes sg-b{0%,42%{opacity:0}58%,86%{opacity:1}98%,100%{opacity:0}}
.sg-pin{animation:sg-pin 7s cubic-bezier(.34,1.56,.64,1) infinite both}
@keyframes sg-pin{0%,36%{opacity:0;transform:translateY(-12px)}44%,86%{opacity:1;transform:none}94%,100%{opacity:0;transform:none}}
`;

export function SurgeFigure({ play, label }: { play: boolean; label: string }) {
  return (
    <Figure play={play} label={label} css={CSS}>
      {CELLS.map((c) => (
        <polygon
          key={`b${c.row}-${c.col}`}
          points={hex(c.x, c.y, R - 1.5)}
          fill={PLATE}
          stroke={MID}
          strokeWidth={1}
        />
      ))}
      {CELLS.filter((c) => c.dA <= 1).map((c) => (
        <polygon
          key={`a${c.row}-${c.col}`}
          className="sg-a"
          points={hex(c.x, c.y, R - 1.5)}
          fill={ACCENT}
          fillOpacity={PEAK[c.dA]}
          style={{ animationDelay: `${c.dA * 0.2}s` }}
        />
      ))}
      {CELLS.filter((c) => c.dB <= 1).map((c) => (
        <polygon
          key={`h${c.row}-${c.col}`}
          className="sg-b"
          points={hex(c.x, c.y, R - 1.5)}
          fill={ACCENT}
          fillOpacity={PEAK[c.dB]}
          style={{ animationDelay: `${c.dB * 0.2}s` }}
        />
      ))}

      <g transform={`translate(${B.x} ${B.y + 2})`}>
        <g className="sg-pin">
          <path d="M0 0 C-1 -4 -7 -8 -7 -14 A7 7 0 1 1 7 -14 C7 -8 1 -4 0 0 Z" fill={INK} />
          <circle cx={0} cy={-14} r={2.6} fill="#fff" />
        </g>
      </g>
    </Figure>
  );
}
