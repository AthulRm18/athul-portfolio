"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { getFrameRect } from "@/components/layout/frameMetrics";
import { useNatureTheme } from "./NatureThemeContext";
import {
  computeFooterMetrics,
  measureFooterProgress,
  type RGB,
  type SkyAtmosphere,
} from "./skyAtmosphere";
import {
  PixelBird,
  type BirdPalette,
  type PixelBirdSize,
} from "./PixelBird";

// Dawn / Golden Hour / Sunset warm amber tones
const AMBER_BODY: RGB = { r: 1, g: 122 / 255, b: 61 / 255 }; // #ff7a3d
const AMBER_BELLY: RGB = { r: 1, g: 226 / 255, b: 184 / 255 }; // #ffe2b8
const AMBER_WING: RGB = { r: 1, g: 184 / 255, b: 77 / 255 }; // warm bright amber
const AMBER_EDGE: RGB = { r: 138 / 255, g: 58 / 255, b: 30 / 255 }; // #8a3a1e
const AMBER_CREAM_EDGE: RGB = { r: 184 / 255, g: 154 / 255, b: 120 / 255 }; // #b89a78
const AMBER_BEAK: RGB = { r: 1, g: 210 / 255, b: 63 / 255 }; // #ffd23f

// High-contrast dark charcoal tones for crisp reading against bright noon sky
const CHARCOAL_BODY: RGB = { r: 44 / 255, g: 51 / 255, b: 66 / 255 };
const CHARCOAL_BELLY: RGB = { r: 96 / 255, g: 108 / 255, b: 128 / 255 };
const CHARCOAL_WING: RGB = { r: 28 / 255, g: 33 / 255, b: 44 / 255 };
const CHARCOAL_EDGE: RGB = { r: 18 / 255, g: 22 / 255, b: 31 / 255 };
const CHARCOAL_CREAM_EDGE: RGB = { r: 62 / 255, g: 72 / 255, b: 90 / 255 };
const CHARCOAL_BEAK: RGB = { r: 214 / 255, g: 162 / 255, b: 66 / 255 };

const EYE_WHITE: RGB = { r: 1, g: 1, b: 1 };

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function mixRgb(a: RGB, b: RGB, t: number): RGB {
  return {
    r: a.r + (b.r - a.r) * t,
    g: a.g + (b.g - a.g) * t,
    b: a.b + (b.b - a.b) * t,
  };
}

function rgbCss(c: RGB): string {
  const r = Math.round(clamp(c.r, 0, 1) * 255);
  const g = Math.round(clamp(c.g, 0, 1) * 255);
  const b = Math.round(clamp(c.b, 0, 1) * 255);
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Computes time-aware bird colors:
 * - Darker charcoal silhouette at Noon/bright Day so wings & body pop against bright blue sky
 * - Warm glowing amber at Dawn, Golden Hour, Sunrise/Sunset, and Dusk
 * - Soft atmospheric horizon scatter for distant 16px birds
 */
function computeTimeAwareBirdPalette(
  atmo: SkyAtmosphere,
  isFar: boolean
): BirdPalette {
  const noonCharcoal = smoothstep(0.18, 0.56, atmo.sunElevation);
  const hazeCol = mixRgb(atmo.skyHorizon, atmo.skyMid, 0.35);
  const hazeAmt = isFar ? 0.24 : 0.04;

  const pickTone = (warm: RGB, cool: RGB, extraSun = 0) => {
    const base = mixRgb(warm, cool, noonCharcoal);
    const sunKissed = extraSun > 0 ? mixRgb(base, atmo.sunColor, extraSun * (1 - noonCharcoal)) : base;
    return rgbCss(mixRgb(sunKissed, hazeCol, hazeAmt));
  };

  return {
    O: pickTone(AMBER_BODY, CHARCOAL_BODY, 0.14),
    C: pickTone(AMBER_BELLY, CHARCOAL_BELLY, 0.16),
    L: pickTone(AMBER_WING, CHARCOAL_WING, 0.18),
    B: pickTone(AMBER_EDGE, CHARCOAL_EDGE, 0),
    S: pickTone(AMBER_CREAM_EDGE, CHARCOAL_CREAM_EDGE, 0),
    W: rgbCss(mixRgb(EYE_WHITE, mixRgb(EYE_WHITE, CHARCOAL_BELLY, 0.15), noonCharcoal)),
    Y: pickTone(AMBER_BEAK, CHARCOAL_BEAK, 0.12),
  };
}

function computeHorizonBands(footerProgress: number, viewportH: number) {
  const { footerOpacity, horizonNormY } = computeFooterMetrics(footerProgress);
  const horizonScreenY = (1 - horizonNormY) * viewportH;

  // Confined strictly to the lower dithered horizon sky right above mountains & water
  const maxY = Math.max(88, horizonScreenY - 24);
  const minY = Math.min(
    maxY - 22,
    Math.max(viewportH * 0.37, horizonScreenY - viewportH * 0.22)
  );
  return { footerOpacity, horizonScreenY, minY, maxY };
}

type BirdMode = "flying" | "approaching" | "perched";

interface BirdFlightState {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseVy: number;
  facingRight: boolean;
  size: PixelBirdSize;
  opacity: number;
  flapDurationMs: number;
  flapDelayMs: number;
  bobAmplitude: number;
  mode: BirdMode;
  isGliding: boolean;
  glideTimer: number;
  perchElapsed: number;
  isBlinking: boolean;
  seed: number;
}

export interface BirdsLayerProps {
  /** Total number of birds in the lower horizon layer (default 4). */
  count?: number;
}

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function createBird(
  id: number,
  viewportW: number,
  viewportH: number,
  scrollNorm: number,
  spawnEdge?: "left" | "right"
): BirdFlightState {
  const isFar = spawnEdge ? Math.random() < 0.45 : id % 2 === 1;
  const size: PixelBirdSize = isFar ? 16 : 32;
  const opacity = isFar ? 0.78 : 0.96;
  const dir =
    spawnEdge === "left"
      ? 1
      : spawnEdge === "right"
        ? -1
        : Math.random() < 0.5
          ? 1
          : -1;

  const speed = isFar ? randomBetween(24, 34) : randomBetween(36, 52);
  const vx = speed * dir;
  const baseVy = randomBetween(-4, 4);

  const { minY, maxY } = computeHorizonBands(scrollNorm, viewportH);
  const y = randomBetween(minY, Math.max(minY + 12, maxY));

  const margin = 48;
  const x =
    spawnEdge === "left"
      ? -margin
      : spawnEdge === "right"
        ? viewportW + margin
        : randomBetween(40, Math.max(120, viewportW - 40));

  const flapDurationMs = Math.round(randomBetween(380, 520));
  const flapDelayMs = -Math.round(Math.random() * flapDurationMs);

  return {
    id,
    x,
    y,
    vx,
    vy: baseVy,
    baseVy,
    facingRight: dir > 0,
    size,
    opacity,
    flapDurationMs,
    flapDelayMs,
    bobAmplitude: isFar ? 1.8 : randomBetween(2.4, 3.4),
    mode: "flying",
    isGliding: false,
    glideTimer: randomBetween(2.4, 5.2),
    perchElapsed: 0,
    isBlinking: false,
    seed: id * 2.17 + Math.random() * 4.2,
  };
}

export function BirdsLayer({ count = 4 }: BirdsLayerProps) {
  const { atmosphere } = useNatureTheme();
  const safeCount = clamp(Math.round(count), 4, 6);
  const [birds, setBirds] = useState<BirdFlightState[]>([]);
  const [reducedMotion, setReducedMotion] = useState(false);

  const isDayOrTwilight = atmosphere.phase !== "Night";

  const nearPalette = useMemo(
    () => computeTimeAwareBirdPalette(atmosphere, false),
    [atmosphere]
  );
  const farPalette = useMemo(
    () => computeTimeAwareBirdPalette(atmosphere, true),
    [atmosphere]
  );

  const birdsRef = useRef<BirdFlightState[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const isActiveRef = useRef(isDayOrTwilight);

  useEffect(() => {
    isActiveRef.current = isDayOrTwilight;
  }, [isDayOrTwilight]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReducedMotion(mq.matches);
    syncMotion();
    mq.addEventListener("change", syncMotion);

    const vw = getFrameRect().width;
    const vh = window.innerHeight;
    const initial = Array.from({ length: safeCount }, (_, idx) =>
      createBird(idx, vw, vh, measureFooterProgress())
    );
    birdsRef.current = initial;
    setBirds(initial);

    if (mq.matches) {
      const updateReducedScroll = () => {
        if (!containerRef.current) return;
        const { footerOpacity } = computeHorizonBands(
          measureFooterProgress(),
          window.innerHeight
        );
        containerRef.current.style.opacity = isActiveRef.current
          ? footerOpacity.toFixed(3)
          : "0";
      };
      updateReducedScroll();
      window.addEventListener("scroll", updateReducedScroll, { passive: true });
      return () => {
        window.removeEventListener("scroll", updateReducedScroll);
        mq.removeEventListener("change", syncMotion);
      };
    }

    let mouseX = -999;
    let mouseY = -999;
    let anchorX = -999;
    let anchorY = -999;
    let mouseIdleSec = 0;

    const releaseCursorVisitor = () => {
      let changed = false;
      for (const b of birdsRef.current) {
        if (b.mode !== "flying") {
          const dir = b.facingRight ? 1 : -1;
          b.mode = "flying";
          b.isGliding = false;
          b.isBlinking = false;
          b.perchElapsed = 0;
          b.glideTimer = randomBetween(1.8, 3.6);
          b.vx = dir * randomBetween(36, 50);
          b.vy = -18;
          changed = true;
        }
      }
      if (changed) {
        setBirds([...birdsRef.current]);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      mouseX = e.clientX - getFrameRect().left;
      mouseY = e.clientY;
      if (Math.hypot(mouseX - anchorX, mouseY - anchorY) > 8) {
        anchorX = mouseX;
        anchorY = mouseY;
        mouseIdleSec = 0;
        releaseCursorVisitor();
      }
    };

    const handlePointerLeave = () => {
      mouseX = -999;
      mouseY = -999;
      anchorX = -999;
      anchorY = -999;
      mouseIdleSec = 0;
      releaseCursorVisitor();
    };

    const handleScroll = () => {
      mouseIdleSec = 0;
      releaseCursorVisitor();
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);
    window.addEventListener("scroll", handleScroll, { passive: true });

    // Positions are read again only after something moved, not on every frame
    let moved = true;
    let frameWidth = vw;
    let footerProgress = 0;
    const markMoved = () => {
      moved = true;
    };
    window.addEventListener("scroll", markMoved, { passive: true });
    window.addEventListener("resize", markMoved);
    const pageHeight = new ResizeObserver(markMoved);
    pageHeight.observe(document.body);

    let rafId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const elapsedMs = now - startTime;
      const elapsedSec = elapsedMs / 1000;

      if (moved) {
        moved = false;
        frameWidth = getFrameRect().width;
        footerProgress = measureFooterProgress();
      }
      const curW = frameWidth;
      const curH = window.innerHeight;
      const scrollNorm = footerProgress;
      const { footerOpacity, minY, maxY } = computeHorizonBands(
        scrollNorm,
        curH
      );

      const effectiveOpacity = isActiveRef.current ? footerOpacity : 0;
      if (containerRef.current) {
        containerRef.current.style.opacity = effectiveOpacity.toFixed(3);
      }
      if (effectiveOpacity <= 0.01) {
        mouseIdleSec = 0;
        return;
      }

      let needsSync = false;
      const list = birdsRef.current;

      const cursorInHorizonPerchZone =
        footerOpacity > 0.55 &&
        mouseX > 32 &&
        mouseX < curW - 32 &&
        mouseY >= minY &&
        mouseY <= maxY;

      if (cursorInHorizonPerchZone) {
        mouseIdleSec += dt;
      } else {
        mouseIdleSec = 0;
      }

      const hasVisitor = list.some((b) => b.mode !== "flying");
      if (mouseIdleSec >= 1.5 && !hasVisitor && cursorInHorizonPerchZone) {
        let chosen: BirdFlightState | null = null;
        let minScore = Infinity;
        for (const b of list) {
          const birdH = (b.size * 14) / 16;
          const d = Math.hypot(
            b.x + b.size * 0.56 - mouseX,
            b.y + birdH * 0.76 - mouseY
          );
          const score = d + (b.size === 16 ? 420 : 0);
          if (score < minScore) {
            minScore = score;
            chosen = b;
          }
        }
        if (chosen) {
          chosen.mode = "approaching";
          chosen.isGliding = false;
          needsSync = true;
        }
      }

      for (let i = 0; i < list.length; i++) {
        const b = list[i];
        const birdH = (b.size * 14) / 16;
        let bobY = 0;
        let tiltDeg = 0;

        if (b.mode === "perched") {
          b.x = mouseX - b.size * 0.56;
          b.y = mouseY - birdH * 0.76;
          b.perchElapsed += dt;
          const nextBlink = b.perchElapsed % 3.6 > 3.44;
          if (nextBlink !== b.isBlinking) {
            b.isBlinking = nextBlink;
            needsSync = true;
          }
        } else if (b.mode === "approaching") {
          const targetX = mouseX - b.size * 0.56;
          const targetY = mouseY - birdH * 0.76;
          const dx = targetX - b.x;
          const dy = targetY - b.y;
          const dist = Math.hypot(dx, dy);

          if (dist < 1.8) {
            b.mode = "perched";
            b.x = targetX;
            b.y = targetY;
            b.vx = 0;
            b.vy = 0;
            b.isGliding = false;
            b.isBlinking = false;
            b.perchElapsed = 0;
            needsSync = true;
          } else {
            const desiredSpeed = clamp(dist * 1.15, 16, 82);
            const steerLerp = Math.min(1, dt * (dist < 44 ? 6.5 : 3.2));
            const targetVx = (dx / dist) * desiredSpeed;
            const targetVy = (dy / dist) * desiredSpeed;
            b.vx += (targetVx - b.vx) * steerLerp;
            b.vy += (targetVy - b.vy) * steerLerp;
            b.x += b.vx * dt;
            b.y = clamp(b.y + b.vy * dt, minY, maxY);

            if (Math.abs(b.vx) > 6) {
              const nextFacing = b.vx >= 0;
              if (nextFacing !== b.facingRight) {
                b.facingRight = nextFacing;
                needsSync = true;
              }
            }

            const settleFactor = clamp(dist / 32, 0, 1);
            const phaseAngle =
              ((elapsedMs - b.flapDelayMs) / b.flapDurationMs) * Math.PI * 2;
            bobY = Math.cos(phaseAngle) * (b.bobAmplitude * 0.65 * settleFactor);
            tiltDeg = clamp((b.vy / 26) * 10, -10, 10) * settleFactor;
          }
        } else {
          b.glideTimer -= dt;
          if (b.glideTimer <= 0) {
            b.isGliding = !b.isGliding;
            b.glideTimer = b.isGliding
              ? randomBetween(1.0, 2.0)
              : randomBetween(2.6, 5.4);
            needsSync = true;
          }

          // Gentle vertical wander constrained strictly inside the lower dithered horizon
          const waveVy = Math.sin(elapsedSec * 0.65 + b.seed) * 7;
          let targetVy = b.baseVy + waveVy + (b.isGliding ? 2.0 : -0.8);
          if (b.y < minY + 12) targetVy += (minY + 12 - b.y) * 1.1;
          if (b.y > maxY - 10) targetVy -= (b.y - (maxY - 10)) * 1.1;
          b.vy += (targetVy - b.vy) * Math.min(1, dt * 2.8);

          b.x += b.vx * dt;
          b.y = clamp(b.y + b.vy * dt, minY, maxY);

          const offMargin = 56;
          if (b.vx > 0 && b.x > curW + offMargin) {
            list[i] = createBird(b.id, curW, curH, scrollNorm, "left");
            needsSync = true;
            continue;
          }
          if (b.vx < 0 && b.x < -offMargin) {
            list[i] = createBird(b.id, curW, curH, scrollNorm, "right");
            needsSync = true;
            continue;
          }

          b.facingRight = b.vx >= 0;

          const phaseAngle =
            ((elapsedMs - b.flapDelayMs) / b.flapDurationMs) * Math.PI * 2;
          bobY = b.isGliding
            ? Math.sin(elapsedSec * 1.6 + b.seed) * 1.3
            : Math.cos(phaseAngle) * b.bobAmplitude;
          tiltDeg = clamp((b.vy / 22) * 10, -10, 10);
        }

        const el = nodeRefs.current.get(b.id);
        if (el) {
          el.style.transform = `translate3d(${b.x.toFixed(2)}px, ${(b.y + bobY).toFixed(2)}px, 0)`;
          const svg = el.firstElementChild as SVGSVGElement | null;
          if (svg) {
            svg.style.transform = `scaleX(${b.facingRight ? 1 : -1}) rotate(${tiltDeg.toFixed(1)}deg)`;
          }
        }
      }

      if (needsSync) {
        setBirds([...list]);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("mouseleave", handlePointerLeave);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("scroll", markMoved);
      window.removeEventListener("resize", markMoved);
      pageHeight.disconnect();
      mq.removeEventListener("change", syncMotion);
    };
  }, [safeCount, reducedMotion]);

  if (birds.length === 0 || !isDayOrTwilight) return null;

  return (
    <div
      ref={containerRef}
      className="needs-lake page-frame fixed inset-y-0 z-[4] pointer-events-none select-none overflow-hidden transition-opacity duration-300"
      style={{ opacity: reducedMotion ? 1 : 0 }}
      aria-hidden="true"
    >
      {birds.map((bird) => (
        <div
          key={bird.id}
          ref={(el) => {
            if (el) {
              nodeRefs.current.set(bird.id, el);
            } else {
              nodeRefs.current.delete(bird.id);
            }
          }}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            pointerEvents: "none",
            willChange: "transform",
            transform: `translate3d(${bird.x.toFixed(2)}px, ${bird.y.toFixed(2)}px, 0)`,
          }}
        >
          <PixelBird
            size={bird.size}
            facingRight={bird.facingRight}
            tiltDeg={
              reducedMotion || bird.mode === "perched"
                ? 0
                : clamp((bird.vy / 22) * 10, -10, 10)
            }
            flapDurationMs={bird.flapDurationMs}
            flapDelayMs={bird.flapDelayMs}
            isGliding={reducedMotion || bird.isGliding}
            isPerched={bird.mode === "perched"}
            isBlinking={bird.isBlinking}
            palette={bird.size === 16 ? farPalette : nearPalette}
            opacity={bird.mode === "perched" ? 1 : bird.opacity}
          />
        </div>
      ))}
    </div>
  );
}
