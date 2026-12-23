"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { recentProjects } from "@/lib/data/projects";
import { ProjectCard } from "@/components/work/ProjectCard";
import FadeContent from "@/components/ui/FadeContent";
import { useIsDark } from "@/components/nature/NatureThemeContext";

function wrapNeg(value: number, cycle: number): number {
  if (cycle <= 0) return 0;
  let m = value % cycle;
  if (m > 0) m -= cycle;
  return m;
}

const EDGE_BAYER = [
  0 / 16, 8 / 16, 2 / 16, 10 / 16,
  12 / 16, 4 / 16, 14 / 16, 6 / 16,
  3 / 16, 11 / 16, 1 / 16, 9 / 16,
  15 / 16, 7 / 16, 13 / 16, 5 / 16,
];

/** Must match .sky-paper in globals.css */
const PAPER_DAY = [255, 255, 255];
const PAPER_NIGHT = [0, 0, 0];

function CarouselEdgeDither({ side }: { side: "left" | "right" }) {
  const isDark = useIsDark();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // On black over a bright screenshot, 4px dither steps read as stripes, so after dark the fade is smooth
    const PIX = isDark ? 1 : 4;
    const [r, g, b] = isDark ? PAPER_NIGHT : PAPER_DAY;
    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const gw = Math.max(4, Math.ceil(rect.width / PIX));
      const gh = Math.max(16, Math.ceil(rect.height / PIX));
      canvas.width = gw;
      canvas.height = gh;
      const img = ctx.createImageData(gw, gh);
      const data = img.data;

      for (let py = 0; py < gh; py++) {
        const v = py / Math.max(1, gh - 1);
        const wave =
          Math.sin(v * Math.PI * 3.5 + (side === "left" ? 0.4 : 1.9)) * 0.035 +
          Math.sin(v * Math.PI * 8.0 + 1.1) * 0.018;

        for (let px = 0; px < gw; px++) {
          const u = px / Math.max(1, gw - 1);
          const distIn = side === "left" ? u : 1 - u;
          // Smooth silky fade + delicate Hero 4px Bayer pixel shimmer dissolving into the paper
          const norm = Math.min(1, Math.max(0, (distIn - 0.06 + wave) / 0.88));
          const raw = 1 - norm;

          let mixAmt = raw;
          if (isDark) {
            mixAmt = raw * raw * (3 - 2 * raw);
          } else if (raw > 0.002 && raw < 0.998) {
            const bayer = EDGE_BAYER[(py & 3) * 4 + (px & 3)];
            const smoothT = raw * raw * (3 - 2 * raw);
            const bayerBand = Math.max(0, Math.min(1, smoothT + (bayer - 0.5) * 0.28));
            mixAmt = smoothT + (bayerBand - smoothT) * (0.34 * Math.sin(raw * Math.PI));
          } else {
            mixAmt = raw <= 0.002 ? 0 : 1;
          }

          const idx = (py * gw + px) * 4;
          data[idx] = r;
          data[idx + 1] = g;
          data[idx + 2] = b;
          data[idx + 3] = Math.round(mixAmt * 255);
        }
      }

      ctx.putImageData(img, 0, 0);
    };

    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [side, isDark]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute top-0 bottom-0 z-20 h-full ${
        // Wide enough on both sides that a passing card's caption fades out instead of being sliced mid-word
        side === "left" ? "left-0 w-16 sm:w-20" : "right-0 w-16 sm:w-20"
      }`}
      style={{ imageRendering: "pixelated" }}
    />
  );
}

/** How close to the centre (in card steps) a card must be for its screenshot to rise */
const RAISE_REACH = 0.36;

export function WorkSection() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const [cardWidth, setCardWidth] = useState(400);
  const [gapPx, setGapPx] = useState(24);

  const autoXRef = useRef(0);
  const nudgeTargetRef = useRef(0);
  const nudgeCurrentRef = useRef(0);
  const pausedRef = useRef(false);
  const draggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragMovedRef = useRef(false);
  const prevPointerXRef = useRef(0);
  const stepPxRef = useRef(424);
  const cycleWRef = useRef(recentProjects.length * 424);
  const viewportWRef = useRef(0);
  const hoveredRef = useRef(-1);

  // One cycle more than the viewport shows, so the loop never runs out of cards
  const [cycles, setCycles] = useState(2);
  const repeatedProjects = useMemo(
    () => Array.from({ length: cycles }, () => recentProjects).flat(),
    [cycles]
  );

  useEffect(() => {
    const syncLayout = () => {
      const mobile = window.innerWidth < 640;
      const desktop = window.innerWidth >= 1024;
      const nextCardW = mobile ? 284 : desktop ? 400 : 340;
      const nextGap = mobile ? 16 : desktop ? 24 : 20;
      setCardWidth(nextCardW);
      setGapPx(nextGap);
      const step = nextCardW + nextGap;
      stepPxRef.current = step;
      cycleWRef.current = recentProjects.length * step;
      const viewportW = viewportRef.current?.clientWidth ?? 0;
      viewportWRef.current = viewportW;
      setCycles(Math.ceil(viewportW / cycleWRef.current) + 1);
    };

    syncLayout();
    window.addEventListener("resize", syncLayout, { passive: true });
    return () => window.removeEventListener("resize", syncLayout);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    const viewport = viewportRef.current;
    if (!track || !viewport) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: "150px" }
    );
    io.observe(viewport);

    let rafId = 0;
    let prevNow = performance.now();
    let raised: HTMLElement | null = null;

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - prevNow) / 1000);
      prevNow = now;

      const cycle = cycleWRef.current;
      const isStepping =
        Math.abs(nudgeTargetRef.current - nudgeCurrentRef.current) > 0.75;

      // Gentle slow horizontal drift when visible and idle
      if (
        visible &&
        !prefersReducedMotion &&
        !pausedRef.current &&
        !draggingRef.current &&
        !isStepping
      ) {
        autoXRef.current = wrapNeg(autoXRef.current - 24 * dt, cycle);
      }

      // Smooth ease toward button/drag target
      if (isStepping) {
        nudgeCurrentRef.current +=
          (nudgeTargetRef.current - nudgeCurrentRef.current) *
          Math.min(1, dt * 8.5);
      } else {
        nudgeCurrentRef.current = nudgeTargetRef.current;
      }

      const x = wrapNeg(autoXRef.current + nudgeCurrentRef.current, cycle);
      track.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;

      // Raise the hovered card's screenshot, or the one passing the centre
      const step = stepPxRef.current;
      const centre = (viewportWRef.current / 2 - x) / step - 0.5;
      const nearest = Math.round(centre);
      let target = hoveredRef.current;
      if (target < 0 && Math.abs(centre - nearest) < RAISE_REACH) target = nearest;
      const next = (track.children[target] as HTMLElement | undefined) ?? null;
      if (next !== raised) {
        raised?.removeAttribute("data-raised");
        next?.setAttribute("data-raised", "");
        raised = next;
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      raised?.removeAttribute("data-raised");
      io.disconnect();
    };
  }, []);

  const stepCarousel = (dir: 1 | -1) => {
    nudgeTargetRef.current += dir * stepPxRef.current;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    draggingRef.current = true;
    dragMovedRef.current = false;
    dragStartXRef.current = e.clientX;
    prevPointerXRef.current = e.clientX;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - prevPointerXRef.current;
    prevPointerXRef.current = e.clientX;
    if (Math.abs(e.clientX - dragStartXRef.current) > 8) {
      dragMovedRef.current = true;
    }
    nudgeTargetRef.current += dx;
    nudgeCurrentRef.current += dx;
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  const handleCardClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (dragMovedRef.current) {
      e.preventDefault();
      dragMovedRef.current = false;
    }
  };

  return (
    <section
      id="work"
      className="py-16 sm:py-24 scroll-mt-[var(--frame-header)]"
    >
      <div>
        <div className="mb-10 sm:mb-12 flex items-end justify-between gap-4">
          <FadeContent
            duration={0.5}
            ease="power2.out"
            initialOpacity={0}
            threshold={0.06}
          >
            <div data-wildlife-obstacle className="w-fit">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-medium tracking-[-0.02em] text-[var(--sky-fg)]">
                Recent projects
              </h2>
            </div>
          </FadeContent>

          {/* Clean top-right prev/next carousel controls */}
          <div
            data-wildlife-obstacle
            className="flex items-center gap-2 shrink-0"
          >
            <button
              type="button"
              onClick={() => stepCarousel(1)}
              aria-label="Previous project"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900/[0.045] text-slate-700 transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-slate-900/[0.09] hover:text-slate-950 night:bg-white/[0.08] night:text-slate-200 night:hover:bg-white/[0.14] night:hover:text-white active:scale-[0.97] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => stepCarousel(-1)}
              aria-label="Next project"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900/[0.045] text-slate-700 transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-slate-900/[0.09] hover:text-slate-950 night:bg-white/[0.08] night:text-slate-200 night:hover:bg-white/[0.14] night:hover:text-white active:scale-[0.97] cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Continuous horizontal slow-rotating carousel with Bayer pixel edge blend */}
        <div
          ref={viewportRef}
          onMouseEnter={() => {
            pausedRef.current = true;
          }}
          onMouseLeave={() => {
            pausedRef.current = false;
            draggingRef.current = false;
          }}
          onFocusCapture={() => {
            pausedRef.current = true;
          }}
          onBlurCapture={() => {
            pausedRef.current = false;
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onDragStart={(e) => e.preventDefault()}
          className="relative overflow-hidden py-2 cursor-grab active:cursor-grabbing touch-pan-y"
        >
          <CarouselEdgeDither side="left" />
          <CarouselEdgeDither side="right" />
          <div
            ref={trackRef}
            className="flex items-stretch will-change-transform"
            style={{ gap: `${gapPx}px` }}
          >
            {repeatedProjects.map((project, idx) => (
              <div
                key={`${project.id}-${idx}`}
                className="shrink-0"
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") hoveredRef.current = idx;
                }}
                onPointerLeave={() => {
                  hoveredRef.current = -1;
                }}
                style={{ width: `${cardWidth}px` }}
              >
                <ProjectCard
                  project={project}
                  onCardClick={handleCardClick}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
