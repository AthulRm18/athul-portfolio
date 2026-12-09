"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { projects } from "@/lib/data/projects";
import { ProjectCard } from "@/components/work/ProjectCard";
import FadeContent from "@/components/ui/FadeContent";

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

function CarouselEdgeDither({ side }: { side: "left" | "right" }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const PIX = 4;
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
          // Smooth silky fade + delicate Hero 4px Bayer pixel shimmer dissolving to #ffffff
          const norm = Math.min(1, Math.max(0, (distIn - 0.06 + wave) / 0.88));
          const raw = 1 - norm;

          let mixAmt = raw;
          if (raw > 0.002 && raw < 0.998) {
            const bayer = EDGE_BAYER[(py & 3) * 4 + (px & 3)];
            const smoothT = raw * raw * (3 - 2 * raw);
            const bayerBand = Math.max(0, Math.min(1, smoothT + (bayer - 0.5) * 0.28));
            mixAmt = smoothT + (bayerBand - smoothT) * (0.34 * Math.sin(raw * Math.PI));
          } else {
            mixAmt = raw <= 0.002 ? 0 : 1;
          }

          const idx = (py * gw + px) * 4;
          data[idx] = 255;
          data[idx + 1] = 255;
          data[idx + 2] = 255;
          data[idx + 3] = Math.round(mixAmt * 255);
        }
      }

      ctx.putImageData(img, 0, 0);
    };

    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [side]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute top-0 bottom-0 z-20 h-full ${
        side === "left" ? "left-0 w-6 sm:w-9" : "right-0 w-16 sm:w-28"
      }`}
      style={{ imageRendering: "pixelated" }}
    />
  );
}

export function WorkSection() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const [cardWidth, setCardWidth] = useState(266);
  const [gapPx, setGapPx] = useState(20);
  const [carouselVisible, setCarouselVisible] = useState(true);

  const autoXRef = useRef(0);
  const nudgeTargetRef = useRef(0);
  const nudgeCurrentRef = useRef(0);
  const pausedRef = useRef(false);
  const draggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragMovedRef = useRef(false);
  const prevPointerXRef = useRef(0);
  const stepPxRef = useRef(286);
  const cycleWRef = useRef(projects.length * 286);

  // Two cycles seamlessly cover max-w-4xl with 33% fewer active DOM SVG nodes
  const repeatedProjects = useMemo(
    () => [...projects, ...projects],
    []
  );

  useEffect(() => {
    const syncLayout = () => {
      const mobile = window.innerWidth < 640;
      const nextCardW = mobile ? 252 : 266;
      const nextGap = mobile ? 16 : 20;
      setCardWidth(nextCardW);
      setGapPx(nextGap);
      const step = nextCardW + nextGap;
      stepPxRef.current = step;
      cycleWRef.current = projects.length * step;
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
        setCarouselVisible(visible);
      },
      { rootMargin: "150px" }
    );
    io.observe(viewport);

    let rafId = 0;
    let prevNow = performance.now();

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
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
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
      className="pt-12 pb-12 sm:pt-16 sm:pb-16 scroll-mt-24"
    >
      <div className="max-w-4xl mx-auto">
        <div className="mb-7 sm:mb-8 flex items-end justify-between gap-4">
          <FadeContent
            duration={0.5}
            ease="power2.out"
            initialOpacity={0}
            threshold={0.18}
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
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900/[0.045] text-slate-700 transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-slate-900/[0.09] hover:text-slate-950 active:scale-[0.97] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => stepCarousel(-1)}
              aria-label="Next project"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900/[0.045] text-slate-700 transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-slate-900/[0.09] hover:text-slate-950 active:scale-[0.97] cursor-pointer"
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
                style={{ width: `${cardWidth}px` }}
              >
                <ProjectCard
                  project={project}
                  onCardClick={handleCardClick}
                  play={carouselVisible}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
