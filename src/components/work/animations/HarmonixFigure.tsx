"use client";

import { Figure, INK, EDGE, MID, LO, PLATE, ALERT } from "./shared";

/** Harmonix: a vibration trace scrolls, and one frequency spikes red as a fault. */

const SCOPE = { x: 40, y: 22, w: 160, h: 56 };
const MID_Y = SCOPE.y + SCOPE.h / 2;
const P = 80;

const WAVE = (() => {
  const pts: string[] = [];
  for (let u = 0; u <= SCOPE.w + P; u += 1.5) {
    const y = MID_Y + Math.sin((2 * Math.PI * u) / 20) * 8 + Math.sin((2 * Math.PI * u) / 40 + 1) * 4;
    pts.push(`${(SCOPE.x + u).toFixed(1)},${y.toFixed(2)}`);
  }
  return `M${pts.join(" L")}`;
})();

const SHAPE = [0.4, 0.85, 0.5, 0.7, 0.35, 0.3, 0.25, 0.2];
const FAULT = 5;
const BAR_W = 10;
const GAP = (160 - 16 - SHAPE.length * BAR_W) / (SHAPE.length - 1);
const BASE_Y = 156;
const MAX_H = 52;

const CSS = `
.hx-wave{animation:hx-wave 3s linear infinite}
@keyframes hx-wave{to{transform:translateX(-${P}px)}}
.hx-bar{animation:hx-bar ease-in-out infinite alternate}
@keyframes hx-bar{from{transform:scaleY(.65)}to{transform:scaleY(1)}}
.hx-fault{animation:hx-fault 6s cubic-bezier(.34,1.4,.64,1) infinite}
@keyframes hx-fault{0%,35%{transform:scaleY(.3)}45%,72%{transform:scaleY(1)}84%,100%{transform:scaleY(.3)}}
.hx-red{animation:hx-red 6s ease infinite}
@keyframes hx-red{0%,38%{opacity:0}46%,70%{opacity:1}80%,100%{opacity:0}}
`;

export function HarmonixFigure({ play, label }: { play: boolean; label: string }) {
  return (
    <Figure play={play} label={label} css={CSS}>
      <defs>
        <clipPath id="hx-scope">
          <rect x={SCOPE.x + 1} y={SCOPE.y + 1} width={SCOPE.w - 2} height={SCOPE.h - 2} rx={9} />
        </clipPath>
      </defs>

      <rect {...SCOPE} rx={10} fill={PLATE} stroke={EDGE} strokeWidth={1.1} />
      <g clipPath="url(#hx-scope)">
        <path className="hx-wave" d={WAVE} stroke={INK} strokeWidth={1.2} />
      </g>

      <line x1={SCOPE.x} x2={SCOPE.x + SCOPE.w} y1={BASE_Y + 0.5} y2={BASE_Y + 0.5} stroke={MID} strokeWidth={1} />
      {SHAPE.map((s, i) => {
        const x = SCOPE.x + 8 + i * (BAR_W + GAP);
        if (i === FAULT) {
          return (
            <g key={i} className="hx-fault tbot">
              <rect x={x} y={BASE_Y - MAX_H} width={BAR_W} height={MAX_H} rx={2.5} fill={LO} stroke={MID} strokeWidth={0.8} />
              <rect className="hx-red" x={x} y={BASE_Y - MAX_H} width={BAR_W} height={MAX_H} rx={2.5} fill={ALERT} opacity={0} />
            </g>
          );
        }
        const h = MAX_H * s;
        return (
          <rect
            key={i}
            className="hx-bar tbot"
            x={x}
            y={BASE_Y - h}
            width={BAR_W}
            height={h}
            rx={2.5}
            fill={LO}
            stroke={MID}
            strokeWidth={0.8}
            style={{
              animationDuration: `${1.1 + (i % 3) * 0.25}s`,
              animationDelay: `${-i * 0.17}s`,
            }}
          />
        );
      })}
    </Figure>
  );
}
