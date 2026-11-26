"use client";

const HEX_R = 20;
const HEX_W = HEX_R * Math.sqrt(3);
const HEX_H = HEX_R * 2;
const ROWS = 5;
const COLS = 8;
const PAD_X = 16;
const PAD_Y = 20;

function hexPoints(cx: number, cy: number, r: number) {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 6;
    return `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`;
  }).join(" ");
}

interface Cell { id: string; cx: number; cy: number; dist: number }

function buildGrid(): Cell[] {
  const cells: Cell[] = [];
  const cr = Math.floor(ROWS / 2);
  const cc = Math.floor(COLS / 2);
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const offset = r % 2 === 1 ? HEX_W / 2 : 0;
      const cx = PAD_X + c * HEX_W + offset;
      const cy = PAD_Y + r * (HEX_H * 0.75);
      const dist = Math.max(Math.abs(r - cr), Math.abs(c - cc));
      cells.push({ id: `${r}-${c}`, cx, cy, dist });
    }
  }
  return cells;
}

const CELLS = buildGrid();
const VW = PAD_X * 2 + COLS * HEX_W + HEX_W / 2;
const VH = PAD_Y * 2 + ROWS * HEX_H * 0.75;
const ORIGIN = CELLS.find((c) => c.dist === 0)!;

export function SurgeAnimation() {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center overflow-hidden"
      style={{ color: "var(--sky-fg, #fafafa)" }}
    >
      <svg
        viewBox={`0 0 ${VW} ${VH}`}
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full"
        aria-hidden
      >
        {CELLS.map((cell) => {
          const dist = Math.min(cell.dist, 3);
          const delay = dist * 0.5;
          return (
            <polygon
              key={cell.id}
              points={hexPoints(cell.cx, cell.cy, HEX_R - 1.5)}
              fill="currentColor"
              fillOpacity="0.03"
              stroke="currentColor"
              strokeOpacity="0.11"
              strokeWidth="0.7"
              style={{
                animation: `sg-hex-${dist} 5s ease-in-out ${delay}s infinite`,
              }}
            />
          );
        })}

        <circle
          cx={ORIGIN.cx}
          cy={ORIGIN.cy}
          r="3.5"
          fill="currentColor"
          style={{ animation: "sg-dot 2.8s ease-in-out infinite" }}
        />
        <circle
          cx={ORIGIN.cx}
          cy={ORIGIN.cy}
          r="10"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.8"
          style={{ animation: "sg-ring 2.8s ease-in-out infinite" }}
        />
      </svg>

      <style>{`
        @keyframes sg-hex-0 {
          0%,100% { fill-opacity:0.03; stroke-opacity:0.11; }
          25%,60%  { fill-opacity:0.24; stroke-opacity:0.55; }
          80%      { fill-opacity:0.08; stroke-opacity:0.22; }
        }
        @keyframes sg-hex-1 {
          0%,100% { fill-opacity:0.03; stroke-opacity:0.11; }
          30%,65%  { fill-opacity:0.14; stroke-opacity:0.35; }
          85%      { fill-opacity:0.06; stroke-opacity:0.16; }
        }
        @keyframes sg-hex-2 {
          0%,100% { fill-opacity:0.03; stroke-opacity:0.11; }
          38%,70%  { fill-opacity:0.09; stroke-opacity:0.22; }
        }
        @keyframes sg-hex-3 {
          0%,100% { fill-opacity:0.03; stroke-opacity:0.11; }
          46%,75%  { fill-opacity:0.05; stroke-opacity:0.15; }
        }
        @keyframes sg-dot {
          0%,100% { r:3.5; fill-opacity:0.85; }
          50%      { r:5;   fill-opacity:0.4; }
        }
        @keyframes sg-ring {
          0%      { r:10;  stroke-opacity:0.3; }
          100%    { r:26;  stroke-opacity:0;   }
        }
      `}</style>
    </div>
  );
}
