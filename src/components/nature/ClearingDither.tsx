"use client";

import { useEffect, useRef } from "react";
import { useNatureTheme } from "./NatureThemeContext";

interface ClearingDitherProps {
  gap?: number;
  density?: number;
  clearing?: number;
  className?: string;
}

/**
 * Organized geometric halftone dot-matrix dither synced to solar atmosphere:
 * - Follows shadcn.io/background/dither (clearing=1, gap=3, density=0.2)
 * - Concentrates cleanly along the upper header framing the title with a soft clear halo
 *   behind the typography, fading smoothly down toward the form.
 */
export function ClearingDither({
  gap = 3,
  density = 0.2,
  clearing = 1,
  className = "",
}: ClearingDitherProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { atmosphere } = useNatureTheme();
  const dotColorRef = useRef(atmosphere.ditherDotRgb);

  useEffect(() => {
    dotColorRef.current = atmosphere.ditherDotRgb;
  }, [atmosphere.ditherDotRgb]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = 1;
    let height = 1;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let mouseX = -999;
    let mouseY = -999;
    let visible = true;

    function resize() {
      if (!canvas) return;
      const parent = canvas.parentElement;
      if (!parent) return;
      width = Math.max(1, parent.clientWidth);
      height = Math.max(1, parent.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    }

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
    });
    io.observe(canvas);

    function onMove(e: PointerEvent) {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
    }

    function onLeave() {
      mouseX = -999;
      mouseY = -999;
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    const step = Math.max(4, gap + 2);
    let raf = 0;
    const start = performance.now();

    function draw(now: number) {
      raf = window.requestAnimationFrame(draw);
      if (!visible || !ctx) return;

      const t = prefersReduced ? 0 : (now - start) / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = dotColorRef.current;

      const cx = width * 0.5;
      // Clearing halo centered over the heading & intro copy in upper half
      const clearY = Math.min(height * 0.25, 130);
      const maxFadeY = Math.min(height * 0.56, 300);

      for (let y = step * 0.5; y < maxFadeY; y += step) {
        const yFade = Math.max(0, 1 - y / maxFadeY);
        const verticalMask = yFade * yFade;

        for (let x = step * 0.5; x < width; x += step) {
          // Organized halftone grid with subtle clearing mask around heading text
          const nx = (x - cx) / Math.max(120, width * 0.34);
          const ny = (y - clearY) / 92;
          const ellipDist = Math.hypot(nx, ny);
          const clearingMask = Math.max(
            0,
            Math.min(1, (ellipDist - 0.52 * clearing) / 0.68)
          );

          // Corner/edge emphasis matching the shadcn halftone top-fade aesthetic
          const edgeBoost = Math.min(1, 0.55 + Math.abs(x - cx) / Math.max(1, width * 0.5) * 0.65);

          // Deterministic subtle micro-variation tied cleanly to density
          const h = Math.sin(x * 19.31 + y * 37.73) * 43758.5453;
          const rnd = h - Math.floor(h);
          const keepThreshold = 0.28 + density * 2.8;
          if (rnd > keepThreshold) continue;

          // Smooth breathing wave across the dot matrix + soft cursor ripple highlight
          const wave = 0.72 + 0.28 * Math.sin(t * 1.15 + x * 0.015 + y * 0.02);
          let cursorBoost = 0;
          if (mouseX > -100 && mouseY > -100) {
            const md = Math.hypot(x - mouseX, y - mouseY);
            if (md < 100) cursorBoost = (1 - md / 100) * 0.45;
          }

          const alpha = Math.min(
            1,
            verticalMask * clearingMask * edgeBoost * wave + cursorBoost * verticalMask
          );
          if (alpha <= 0.04) continue;

          ctx.globalAlpha = alpha;
          const dotSize = 1.5 + alpha * 0.55;
          ctx.fillRect(x - dotSize * 0.5, y - dotSize * 0.5, dotSize, dotSize);
        }
      }
    }

    raf = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [gap, density, clearing]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      aria-hidden="true"
    />
  );
}
