"use client";

import { useEffect, useRef } from "react";

const NODES = [
  { id: "c", x: 160, y: 128, r: 7, ring: 20, center: true },
  { id: "a", x: 76,  y: 68,  r: 4, ring: 12 },
  { id: "b", x: 244, y: 68,  r: 4, ring: 12 },
  { id: "d", x: 58,  y: 188, r: 4, ring: 12 },
  { id: "e", x: 262, y: 188, r: 4, ring: 12 },
  { id: "f", x: 144, y: 214, r: 4, ring: 12 },
  { id: "g", x: 176, y: 28,  r: 3.5, ring: 10 },
];

const EDGES = [
  ["c","a"],["c","b"],["c","d"],["c","e"],["c","f"],
  ["a","g"],["b","g"],["a","b"],["d","f"],
];

function np(id: string) { return NODES.find((n) => n.id === id)!; }
function d(ms: number) { return new Promise((r) => setTimeout(r, ms)); }

export function CortexAnimation() {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    let cancelled = false;

    const run = async () => {
      if (cancelled) return;
      await d(800);
      if (cancelled) return;

      setNode(svg, "e", "fault");
      setEdge(svg, "c", "e", "fault");
      await d(1000);
      if (cancelled) return;

      setNode(svg, "c", "heal"); await d(200);
      setNode(svg, "e", "heal"); setEdge(svg, "c", "e", "heal"); await d(200);
      setNode(svg, "a", "heal"); setNode(svg, "b", "heal"); await d(200);
      setNode(svg, "d", "heal"); setNode(svg, "f", "heal"); setNode(svg, "g", "heal");
      await d(900);
      if (cancelled) return;

      reset(svg);
      await d(2000);
      if (!cancelled) run();
    };

    const t = setTimeout(run, 400);
    return () => { cancelled = true; clearTimeout(t); };
  }, []);

  return (
    <div
      className="absolute inset-0 flex items-center justify-center"
      style={{ color: "var(--sky-fg, #fafafa)" }}
    >
      <svg
        ref={svgRef}
        viewBox="0 0 320 256"
        shapeRendering="crispEdges"
        className="w-full h-full"
        style={{ maxWidth: "100%", maxHeight: "100%" }}
        aria-hidden
      >
        {EDGES.map(([a, b]) => {
          const pa = np(a); const pb = np(b);
          return (
            <line
              key={`${a}-${b}`}
              data-edge={`${a}-${b}`}
              x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y}
              stroke="currentColor"
              strokeOpacity="0.22"
              strokeWidth="1.5"
              strokeDasharray="4 4"
              style={{ transition: "stroke-opacity 0.45s steps(4), stroke-width 0.45s steps(3)" }}
            />
          );
        })}

        {NODES.map((n) => {
          const ringSize = Math.round(n.ring * 1.8);
          const fillSize = Math.round(n.r * 2);
          return (
            <g key={n.id} data-node={n.id}>
              <rect
                data-role="ring"
                x={Math.round(n.x - ringSize / 2)}
                y={Math.round(n.y - ringSize / 2)}
                width={ringSize}
                height={ringSize}
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.18"
                strokeWidth="1.5"
                strokeDasharray="3 3"
                style={{ transition: "stroke-opacity 0.45s steps(4)" }}
              />
              <rect
                data-role="fill"
                x={Math.round(n.x - fillSize / 2)}
                y={Math.round(n.y - fillSize / 2)}
                width={fillSize}
                height={fillSize}
                fill="currentColor"
                fillOpacity={n.center ? "0.48" : "0.22"}
                style={{ transition: "fill-opacity 0.45s steps(4)" }}
              />
            </g>
          );
        })}

        <rect
          x={np("c").x - 24}
          y={np("c").y - 24}
          width="48"
          height="48"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="4 4"
          style={{
            transformOrigin: `${np("c").x}px ${np("c").y}px`,
            animation: "cx-outer-px 3.2s steps(6) infinite",
          }}
        />
      </svg>

      <style>{`
        @keyframes cx-outer-px {
          0%, 100% { transform: scale(0.95); stroke-opacity: 0.28; }
          50%      { transform: scale(1.45); stroke-opacity: 0; }
        }
      `}</style>
    </div>
  );
}

function setNode(svg: SVGSVGElement, id: string, state: "fault"|"heal") {
  const g = svg.querySelector(`[data-node="${id}"]`);
  if (!g) return;
  const ring = g.querySelector("[data-role='ring']") as SVGCircleElement;
  const fill = g.querySelector("[data-role='fill']") as SVGCircleElement;
  if (state === "fault") {
    ring.setAttribute("stroke-opacity", "0.06");
    fill.setAttribute("fill-opacity", "0.06");
  } else {
    ring.setAttribute("stroke-opacity", "0.65");
    fill.setAttribute("fill-opacity", "0.7");
  }
}

function setEdge(svg: SVGSVGElement, a: string, b: string, state: "fault"|"heal") {
  const el =
    (svg.querySelector(`[data-edge="${a}-${b}"]`) ||
     svg.querySelector(`[data-edge="${b}-${a}"]`)) as SVGLineElement | null;
  if (!el) return;
  if (state === "fault") {
    el.setAttribute("stroke-opacity", "0.04");
    el.setAttribute("stroke-width", "0.8");
  } else {
    el.setAttribute("stroke-opacity", "0.55");
    el.setAttribute("stroke-width", "1.3");
  }
}

function reset(svg: SVGSVGElement) {
  NODES.forEach((n) => {
    const g = svg.querySelector(`[data-node="${n.id}"]`);
    if (!g) return;
    (g.querySelector("[data-role='ring']") as SVGCircleElement)
      .setAttribute("stroke-opacity", "0.14");
    (g.querySelector("[data-role='fill']") as SVGCircleElement)
      .setAttribute("fill-opacity", n.center ? "0.35" : "0.14");
  });
  EDGES.forEach(([a, b]) => {
    const el =
      (svg.querySelector(`[data-edge="${a}-${b}"]`) ||
       svg.querySelector(`[data-edge="${b}-${a}"]`)) as SVGLineElement | null;
    if (!el) return;
    el.setAttribute("stroke-opacity", "0.16");
    el.setAttribute("stroke-width", "0.9");
  });
}
