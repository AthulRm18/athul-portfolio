"use client";

import { useEffect, useRef } from "react";
import { useNatureTheme } from "./NatureThemeContext";
import type { RGB, SkyAtmosphere } from "./skyAtmosphere";

const BAYER_4X4 = [
  0 / 16, 8 / 16, 2 / 16, 10 / 16,
  12 / 16, 4 / 16, 14 / 16, 6 / 16,
  3 / 16, 11 / 16, 1 / 16, 9 / 16,
  15 / 16, 7 / 16, 13 / 16, 5 / 16,
];

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}

function mixRgb(a: RGB, b: RGB, t: number): RGB {
  return {
    r: a.r + (b.r - a.r) * t,
    g: a.g + (b.g - a.g) * t,
    b: a.b + (b.b - a.b) * t,
  };
}

function hash2(x: number, y: number): number {
  const mX = ((x % 64) + 64) % 64 + 0.17;
  const mY = ((y % 64) + 64) % 64 + 0.17;
  let a = (mX * 0.1031) % 1;
  let b = (mY * 0.1136) % 1;
  let c = (mX * 0.1378) % 1;
  const d = a * (b + 0.31) + b * (c + 0.31) + c * (a + 0.31);
  a += d;
  b += d;
  c += d;
  a = (a * b) % 1;
  b = (b * c) % 1;
  return ((a * b + c) % 1 + 1) % 1;
}

function gradNoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
  const uy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);

  const dotCorner = (cx: number, cy: number, dx: number, dy: number) => {
    const ang = hash2(cx, cy) * 6.2831853;
    return Math.cos(ang) * dx + Math.sin(ang) * dy;
  };

  const n00 = dotCorner(ix, iy, fx, fy);
  const n10 = dotCorner(ix + 1, iy, fx - 1, fy);
  const n01 = dotCorner(ix, iy + 1, fx, fy - 1);
  const n11 = dotCorner(ix + 1, iy + 1, fx - 1, fy - 1);

  const nx0 = n00 + (n10 - n00) * ux;
  const nx1 = n01 + (n11 - n01) * ux;
  return clamp01((nx0 + (nx1 - nx0) * uy) * 0.72 + 0.5);
}

function fbm3(x: number, y: number): number {
  let v = 0;
  let amp = 0.54;
  let px = x;
  let py = y;
  for (let i = 0; i < 3; i++) {
    v += amp * gradNoise(px, py);
    const nx = 0.8 * px + 0.6 * py;
    const ny = -0.6 * px + 0.8 * py;
    px = nx * 2.02;
    py = ny * 2.02;
    amp *= 0.5;
  }
  return v;
}

export interface SectionSkyGlowProps {
  variant?: "sky" | "afterglow" | "mist";
  pad?: number;
  className?: string;
}

/**
 * Renders a subtle, Hero-matched 4px ordered Bayer sky & gently drifting cloud
 * halo behind each card section — tightening neatly around the card in natural
 * organic rounded cloud billows, changing live with the 24-hour sky, and fading
 * on like a soft backlight turning on cleanly into #ffffff.
 */
export function SectionSkyGlow({
  variant = "sky",
  pad = 52,
  className = "",
}: SectionSkyGlowProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { atmosphere } = useNatureTheme();
  const atmoRef = useRef<SkyAtmosphere>(atmosphere);
  const repaintRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    atmoRef.current = atmosphere;
    repaintRef.current?.();
  }, [atmosphere]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const PIXEL_STEP = 4;
    const padTexels = pad / PIXEL_STEP;
    let gw = 160;
    let gh = 90;
    let imgData = ctx.createImageData(gw, gh);
    let visible = false;
    let rafId = 0;
    let simTime = 0;
    let lastDraw = 0;
    let bloomTarget = prefersReducedMotion ? 1 : 0;
    let bloomCurrent = prefersReducedMotion ? 1 : 0;

    const measure = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nextW = Math.max(48, Math.min(320, Math.round(rect.width / PIXEL_STEP)));
      const nextH = Math.max(36, Math.min(240, Math.round(rect.height / PIXEL_STEP)));
      if (nextW !== gw || nextH !== gh) {
        gw = nextW;
        gh = nextH;
        canvas.width = gw;
        canvas.height = gh;
        imgData = ctx.createImageData(gw, gh);
      }
    };

    const drawFrame = (timeSec: number) => {
      const atmo = atmoRef.current;
      const data = imgData.data;

      const isNight = atmo.phase === "Night";
      // Keep Night luminous cool moonlit periwinkle-indigo (never muddy gray), adapting live with sun/moon sky
      const skyTop = isNight
        ? mixRgb(atmo.skyTop, { r: 0.30, g: 0.44, b: 0.82 }, 0.62)
        : atmo.skyTop;
      const skyMid = isNight
        ? mixRgb(atmo.skyMid, { r: 0.42, g: 0.58, b: 0.90 }, 0.60)
        : atmo.skyMid;
      const skyHorizon = isNight
        ? mixRgb(atmo.skyHorizon, { r: 0.58, g: 0.72, b: 0.96 }, 0.55)
        : atmo.skyHorizon;
      const cloudCol = isNight
        ? { r: 0.88, g: 0.93, b: 1.0 }
        : mixRgb(atmo.cloudColor, { r: 1, g: 1, b: 1 }, 0.25);
      const glowWarm = mixRgb(atmo.sunGlow, { r: 1, g: 1, b: 1 }, 0.32);

      // Subtle atmospheric backlight strength
      const maxHaloTint = isNight ? 0.38 : atmo.isDayTextDark ? 0.48 : 0.44;
      const midLum = 0.2126 * skyMid.r + 0.7152 * skyMid.g + 0.0722 * skyMid.b;
      const gammaPow = 1.15 + (1.0 - smoothstep(0.12, 0.48, midLum)) * 0.35;

      const phaseSeed = variant === "afterglow" ? 3.7 : variant === "mist" ? 7.4 : 1.2;

      // Soft pill-rounded organic shape spreading cleanly around the card (never square or clipped)
      const innerInset = padTexels + 1.5;
      const reach = Math.max(5, padTexels * 0.76);
      const minHalf = Math.min((gw - 1) * 0.5, (gh - 1) * 0.5) - innerInset;
      const cornerR = Math.min(28, Math.max(12, minHalf * 0.65));
      const boxHalfW = Math.max(2, (gw - 1) * 0.5 - innerInset - cornerR);
      const boxHalfH = Math.max(2, (gh - 1) * 0.5 - innerInset - cornerR);

      for (let py = 0; py < gh; py++) {
        const v = 1 - py / (gh - 1);
        const cy = Math.abs(py - (gh - 1) * 0.5);

        for (let px = 0; px < gw; px++) {
          const u = px / (gw - 1);
          const cx = Math.abs(px - (gw - 1) * 0.5);

          const bayer = BAYER_4X4[(py & 3) * 4 + (px & 3)];

          const dx = Math.max(0, cx - boxHalfW);
          const dy = Math.max(0, cy - boxHalfH);
          const sdfTexels = Math.hypot(dx, dy) - cornerR;

          // Subtle organic cloud wave lobes drifting calmly around perimeter
          const waveLobe =
            (gradNoise(u * 4.2 + phaseSeed - timeSec * 0.013, v * 3.4 + phaseSeed) - 0.5) * 0.38 +
            (gradNoise(u * 9.0 - timeSec * 0.008, v * 7.5 + phaseSeed * 1.9) - 0.5) * 0.16;

          const normOut = sdfTexels / reach;
          const organicFade = clamp01(1 - (normOut + waveLobe));

          const idx = (py * gw + px) * 4;
          if (organicFade <= 0.002) {
            // Transparent outside cloud halo so cards & nearby sky transitions never get clipped by a white box
            data[idx] = 0;
            data[idx + 1] = 0;
            data[idx + 2] = 0;
            data[idx + 3] = 0;
            continue;
          }

          // Hero-style 11-band Bayer sky gradient
          const skyQuant = Math.min(1, Math.floor(v * 11 + bayer) / 11);
          let col = mixRgb(skyHorizon, skyMid, smoothstep(0, 0.5, skyQuant));
          col = mixRgb(col, skyTop, smoothstep(0.45, 1, skyQuant));

          if (variant === "afterglow") {
            const warmBand = smoothstep(0.0, 0.72, 1 - v) * 0.28;
            col = mixRgb(col, glowWarm, warmBand);
          }

          // Smoothly flowing Hero clouds drifting across the halo
          const driftX = u * 2.4 - timeSec * 0.018 + phaseSeed;
          const cRaw = fbm3(driftX * 1.4, v * 1.9 + phaseSeed * 0.35);
          const cSoft = smoothstep(0.42, 0.68, cRaw);
          const cStep = Math.floor(cSoft * 6 + bayer) / 6;
          const cMix =
            (cSoft + (cStep - cSoft) * 0.68) *
            Math.min(0.90, atmo.cloudAlpha * 1.15 + 0.15);
          col = mixRgb(col, mixRgb(col, cloudCol, 0.88), cMix);

          // Smooth wide backlight falloff + subtle Hero 4px Bayer cloud shimmer
          let edgeAlpha = 1;
          if (organicFade < 0.998) {
            const s = smoothstep(0, 1, organicFade);
            const curved = Math.pow(s, gammaPow * 1.12);
            const bayerMask = smoothstep(
              0,
              1,
              clamp01(curved + (bayer - 0.5) * 0.22)
            );
            const blendT = 0.28 * Math.sin(organicFade * Math.PI);
            edgeAlpha = clamp01(curved + (bayerMask - curved) * blendT);
          }
          const alpha = edgeAlpha * maxHaloTint;

          data[idx] = Math.round(clamp01(col.r) * 255);
          data[idx + 1] = Math.round(clamp01(col.g) * 255);
          data[idx + 2] = Math.round(clamp01(col.b) * 255);
          data[idx + 3] = Math.round(clamp01(alpha) * 255);
        }
      }

      ctx.putImageData(imgData, 0, 0);
    };

    const computeBloomTarget = () => {
      if (prefersReducedMotion) return 1;
      const host = canvas.parentElement ?? canvas;
      const rect = host.getBoundingClientRect();
      const vh = Math.max(1, window.innerHeight);
      // Use upper-card focal point so tall cards start blooming smoothly on entry
      const focusY = Math.min(rect.top + 150, (rect.top + rect.bottom) * 0.5);
      // Emerge gracefully from behind the card as it enters lower viewport (95% -> 56%)
      const raw = clamp01((0.95 * vh - focusY) / (0.39 * vh));
      return smoothstep(0, 1, raw);
    };

    const applyBloomStyle = (val: number) => {
      const scale = 0.91 + 0.09 * val;
      canvas.style.opacity = val.toFixed(3);
      canvas.style.transform = `scale(${scale.toFixed(4)})`;
    };

    const handleScroll = () => {
      bloomTarget = computeBloomTarget();
    };

    measure();
    drawFrame(0);
    bloomTarget = computeBloomTarget();
    bloomCurrent = bloomTarget;
    applyBloomStyle(bloomCurrent);

    repaintRef.current = () => {
      lastDraw = 0;
      drawFrame(simTime);
    };

    const ro = new ResizeObserver(() => {
      measure();
      drawFrame(simTime);
      bloomTarget = computeBloomTarget();
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
        if (visible) bloomTarget = computeBloomTarget();
      },
      { rootMargin: "120px" }
    );
    io.observe(canvas);

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });

    if (!prefersReducedMotion) {
      let prevNow = performance.now();
      const tick = (now: number) => {
        rafId = window.requestAnimationFrame(tick);
        const dt = Math.min(0.05, (now - prevNow) / 1000);
        prevNow = now;
        simTime += dt;

        bloomTarget = computeBloomTarget();
        if (Math.abs(bloomTarget - bloomCurrent) > 0.002) {
          // Smooth responsive ease (~not too slow, not too snappy) as user scrolls
          bloomCurrent += (bloomTarget - bloomCurrent) * Math.min(1, dt * 6.5);
          applyBloomStyle(bloomCurrent);
        } else if (bloomCurrent !== bloomTarget) {
          bloomCurrent = bloomTarget;
          applyBloomStyle(bloomCurrent);
        }

        if (visible && bloomCurrent > 0.01 && now - lastDraw >= 45) {
          lastDraw = now;
          drawFrame(simTime);
        }
      };
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      repaintRef.current = null;
      ro.disconnect();
      io.disconnect();
    };
  }, [variant, pad]);

  const spanPx = pad * 2;
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute z-0 will-change-[transform,opacity] ${className}`}
      style={{
        imageRendering: "pixelated",
        top: -pad,
        left: -pad,
        width: `calc(100% + ${spanPx}px)`,
        height: `calc(100% + ${spanPx}px)`,
        opacity: 0,
        transform: "scale(0.91)",
      }}
    />
  );
}
