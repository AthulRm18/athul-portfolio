"use client";

import { Figure, INK, EDGE, MID, LO, PLATE, ACCENT, ALERT } from "./shared";

/** CorteX: one pod fails, the operator swaps in a healthy one. */

const C = { x: 120, y: 90 };
const PODS = [
  { x: 60, y: 50 },
  { x: 180, y: 50 },
  { x: 60, y: 130 },
  { x: 180, y: 130 },
];
const FAULT = 1;

const CSS = `
.cx-flow{animation:cx-flow 1.4s linear infinite}
@keyframes cx-flow{to{stroke-dashoffset:-14}}
.cx-fault{animation:cx-fault 6s ease infinite}
@keyframes cx-fault{0%,18%{opacity:0}24%,46%{opacity:1}54%,100%{opacity:0}}
.cx-old{animation:cx-old 6s cubic-bezier(.65,0,.35,1) infinite}
@keyframes cx-old{0%,46%{opacity:1;transform:scale(1)}54%,88%{opacity:0;transform:scale(.5)}96%,100%{opacity:1;transform:scale(1)}}
.cx-new{animation:cx-new 6s cubic-bezier(.34,1.4,.64,1) infinite}
@keyframes cx-new{0%,52%{opacity:0;transform:scale(.5)}60%,86%{opacity:1;transform:scale(1)}94%,100%{opacity:0;transform:scale(1)}}
`;

function Pod({ stroke = EDGE }: { stroke?: string }) {
  return (
    <g>
      <rect x={-16} y={-16} width={32} height={32} rx={8} fill={PLATE} stroke={stroke} strokeWidth={1.15} />
      <rect x={-8} y={-5} width={16} height={3} rx={1.5} fill={MID} />
      <rect x={-8} y={2} width={10} height={3} rx={1.5} fill={LO} />
    </g>
  );
}

export function CortexFigure({ play, label }: { play: boolean; label: string }) {
  return (
    <Figure play={play} label={label} css={CSS}>
      {PODS.map((p, i) => (
        <g key={`e${i}`}>
          <line x1={p.x} y1={p.y} x2={C.x} y2={C.y} stroke={LO} strokeWidth={1.1} />
          <line
            className="cx-flow"
            x1={p.x}
            y1={p.y}
            x2={C.x}
            y2={C.y}
            stroke={MID}
            strokeWidth={1.1}
            strokeDasharray="2 5"
          />
        </g>
      ))}

      <circle cx={C.x} cy={C.y} r={18} fill={PLATE} stroke={INK} strokeWidth={1.2} />
      <circle cx={C.x} cy={C.y} r={5} fill={INK} />

      {PODS.map((p, i) => (
        <g key={`p${i}`} transform={`translate(${p.x} ${p.y})`}>
          {i === FAULT ? (
            <>
              <g className="cx-old tb">
                <Pod />
                <rect
                  className="cx-fault"
                  x={-16}
                  y={-16}
                  width={32}
                  height={32}
                  rx={8}
                  fill={ALERT}
                  fillOpacity={0.14}
                  stroke={ALERT}
                  strokeWidth={1.4}
                  opacity={0}
                />
              </g>
              <g className="cx-new tb" opacity={0}>
                <Pod stroke={ACCENT} />
                <circle cx={14} cy={-14} r={6} fill={ACCENT} />
                <path d="M11.4 -14 l1.8 1.9 l3.4 -3.6" stroke="#fff" strokeWidth={1.4} />
              </g>
            </>
          ) : (
            <Pod />
          )}
        </g>
      ))}
    </Figure>
  );
}
