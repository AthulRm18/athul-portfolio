"use client";

import { Figure, INK, EDGE, MID, LO, PLATE, ACCENT } from "./shared";

/** Search Re-Ranker: the trusted result rises to the top, the sponsored one sinks. */

const X = 40;
const W = 160;
const H = 30;
const SLOT = [52, 92, 132];

const CSS = `
.sr-down{animation:sr-down 6s cubic-bezier(.65,0,.35,1) infinite}
@keyframes sr-down{0%,30%{transform:none;opacity:1}48%,82%{transform:translateY(80px);opacity:.45}100%{transform:none;opacity:1}}
.sr-up{animation:sr-up 6s cubic-bezier(.65,0,.35,1) infinite}
@keyframes sr-up{0%,30%{transform:none}48%,82%{transform:translateY(-80px)}100%{transform:none}}
.sr-hi{animation:sr-hi 6s ease infinite}
@keyframes sr-hi{0%,44%{opacity:0}52%,80%{opacity:1}92%,100%{opacity:0}}
`;

function Card({ trust, bar }: { trust?: boolean; bar: number }) {
  return (
    <g>
      <rect width={W} height={H} rx={8} fill={PLATE} stroke={EDGE} strokeWidth={1.1} />
      {trust && (
        <rect className="sr-hi" width={W} height={H} rx={8} stroke={ACCENT} strokeWidth={1.6} opacity={0} />
      )}
      <rect x={8} y={7} width={16} height={16} rx={4} fill={LO} />
      <rect x={32} y={10} width={58} height={4} rx={2} fill={MID} />
      <rect x={32} y={18} width={36} height={3.5} rx={1.75} fill={LO} />
      <rect x={110} y={13} width={38} height={4} rx={2} fill={LO} />
      <rect x={110} y={13} width={38 * bar} height={4} rx={2} fill={trust ? ACCENT : MID} />
    </g>
  );
}

export function SearchRankerFigure({ play, label }: { play: boolean; label: string }) {
  return (
    <Figure play={play} label={label} css={CSS}>
      <rect x={X} y={16} width={W} height={24} rx={12} fill={PLATE} stroke={EDGE} strokeWidth={1.1} />
      <circle cx={X + 14} cy={27.5} r={4} stroke={INK} strokeWidth={1.2} />
      <path d={`M${X + 17} 30.5 l3 3`} stroke={INK} strokeWidth={1.3} />
      <rect x={X + 28} y={26} width={60} height={3.5} rx={1.75} fill={MID} />

      <g transform={`translate(${X} ${SLOT[0]})`}>
        <g className="sr-down">
          <Card bar={0.35} />
        </g>
      </g>
      <g transform={`translate(${X} ${SLOT[1]})`}>
        <Card bar={0.6} />
      </g>
      <g transform={`translate(${X} ${SLOT[2]})`}>
        <g className="sr-up">
          <Card trust bar={0.92} />
        </g>
      </g>
    </Figure>
  );
}
