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
        shapeRendering="crispEdges"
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
              fillOpacity="0.04"
              stroke="currentColor"
              strokeOpacity="0.16"
              strokeWidth="1.2"
              style={{
                animation: `sg-hex-${dist} 4.5s steps(4) ${delay}s infinite`,
              }}
            />
          );
        })}

        <rect
          x={Math.round(ORIGIN.cx - 4)}
          y={Math.round(ORIGIN.cy - 4)}
          width="8"
          height="8"
          fill="currentColor"
          style={{ animation: "sg-dot-px 2.6s steps(4) infinite" }}
        />
        <rect
          x={Math.round(ORIGIN.cx - 10)}
          y={Math.round(ORIGIN.cy - 10)}
          width="20"
          height="20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="4 4"
          style={{
            transformOrigin: `${ORIGIN.cx}px ${ORIGIN.cy}px`,
            animation: "sg-ring-px 2.6s steps(6) infinite",
          }}
        />
      </svg>

      <style>{`
        @keyframes sg-hex-0 {
          0%,100% { fill-opacity:0.04; stroke-opacity:0.16; }
          25%,60%  { fill-opacity:0.32; stroke-opacity:0.65; }
          80%      { fill-opacity:0.10; stroke-opacity:0.28; }
        }
        @keyframes sg-hex-1 {
          0%,100% { fill-opacity:0.04; stroke-opacity:0.16; }
          30%,65%  { fill-opacity:0.18; stroke-opacity:0.42; }
          85%      { fill-opacity:0.08; stroke-opacity:0.20; }
        }
        @keyframes sg-hex-2 {
          0%,100% { fill-opacity:0.04; stroke-opacity:0.16; }
          38%,70%  { fill-opacity:0.11; stroke-opacity:0.26; }
        }
        @keyframes sg-hex-3 {
          0%,100% { fill-opacity:0.04; stroke-opacity:0.16; }
          46%,75%  { fill-opacity:0.06; stroke-opacity:0.18; }
        }
        @keyframes sg-dot-px {
          0%,100% { fill-opacity:0.9; }
          50%      { fill-opacity:0.4; }
        }
        @keyframes sg-ring-px {
          0%      { transform: scale(1); stroke-opacity:0.45; }
          100%    { transform: scale(2.6); stroke-opacity:0; }
        }
      `}</style>
    </div>
  );
}
