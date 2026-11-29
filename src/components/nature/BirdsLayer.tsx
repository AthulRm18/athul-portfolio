"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useNatureTheme } from "./NatureThemeContext";
import type { RGB, SkyAtmosphere } from "./skyAtmosphere";
import {
  PixelBird,
  type BirdPalette,
  type PixelBirdSize,
} from "./PixelBird";

const BASE_ORANGE: RGB = { r: 1, g: 122 / 255, b: 61 / 255 };
const BASE_CREAM: RGB = { r: 1, g: 226 / 255, b: 184 / 255 };
const BASE_WING_LIGHT: RGB = { r: 1, g: 179 / 255, b: 71 / 255 }; // #ffb347
const BASE_EDGE_ORANGE: RGB = { r: 138 / 255, g: 58 / 255, b: 30 / 255 }; // #8a3a1e
const BASE_EDGE_CREAM: RGB = { r: 184 / 255, g: 154 / 255, b: 120 / 255 }; // #b89a78
const BASE_EYE: RGB = { r: 1, g: 1, b: 1 };
const BASE_BEAK: RGB = { r: 1, g: 210 / 255, b: 63 / 255 };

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

function mulRgb(a: RGB, b: RGB): RGB {
  return { r: a.r * b.r, g: a.g * b.g, b: a.b * b.b };
}

function scaleRgb(c: RGB, s: number): RGB {
  return { r: c.r * s, g: c.g * s, b: c.b * s };
}

function rgbCss(c: RGB): string {
  const r = Math.round(clamp(c.r, 0, 1) * 255);
  const g = Math.round(clamp(c.g, 0, 1) * 255);
  const b = Math.round(clamp(c.b, 0, 1) * 255);
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Computes physical outdoor illumination across time-of-day sky phases:
 * crisp neutral sun at midday, warm key rim at dawn/golden hour,
 * cool dusk fill at twilight, moonlit low-luminance blue at night, and
 * subtle aerial perspective scatter for smaller distant birds.
 */
function computeNaturalBirdPalette(
  atmo: SkyAtmosphere,
  isFar: boolean
): BirdPalette {
  const dayFactor = smoothstep(-0.14, 0.34, atmo.sunElevation);
  const goldenFactor =
    smoothstep(-0.08, 0.08, atmo.sunElevation) *
    (1 - smoothstep(0.14, 0.56, atmo.sunElevation));

  const skyBounce = mixRgb(atmo.skyMid, atmo.skyHorizon, 0.42);
  const sunTint = mixRgb({ r: 1, g: 1, b: 1 }, atmo.sunColor, 0.42 * goldenFactor);
  const nightAmbient = mixRgb(skyBounce, atmo.moonColor, 0.45);

  const keyBrightness = 0.44 + 0.56 * dayFactor;
  const ambientLift = mixRgb(nightAmbient, skyBounce, dayFactor);

  const lightFeather = (base: RGB, skyBounceAmt: number, moonMix: number): RGB => {
    const sunlit = mulRgb(base, sunTint);
    const bounced = mixRgb(sunlit, ambientLift, skyBounceAmt);
    const nightLit = mixRgb(scaleRgb(base, 0.55), nightAmbient, moonMix);
    const shaded = mixRgb(nightLit, scaleRgb(bounced, keyBrightness), dayFactor);
    return isFar ? mixRgb(shaded, skyBounce, 0.22) : shaded;
  };

  return {
    O: rgbCss(lightFeather(BASE_ORANGE, 0.08, 0.44)),
    C: rgbCss(lightFeather(BASE_CREAM, 0.12, 0.38)),
    L: rgbCss(lightFeather(BASE_WING_LIGHT, 0.08, 0.4)),
    B: rgbCss(lightFeather(BASE_EDGE_ORANGE, 0.14, 0.5)),
    S: rgbCss(lightFeather(BASE_EDGE_CREAM, 0.16, 0.44)),
    W: rgbCss(lightFeather(BASE_EYE, 0.04, 0.24)),
    Y: rgbCss(lightFeather(BASE_BEAK, 0.06, 0.4)),
  };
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
  /** Total number of birds in the sky layer (default 4 for a calm, sparse look). */
  count?: number;
}

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function createBird(
  id: number,
  viewportW: number,
  viewportH: number,
  spawnEdge?: "left" | "right"
): BirdFlightState {
  const isFar = spawnEdge ? Math.random() < 0.45 : id % 2 === 1;
  const size: PixelBirdSize = isFar ? 16 : 32;
  const opacity = isFar ? 0.72 : 0.94;
  const dir =
    spawnEdge === "left"
      ? 1
      : spawnEdge === "right"
        ? -1
        : Math.random() < 0.5
          ? 1
          : -1;

  const speed = isFar ? randomBetween(24, 36) : randomBetween(38, 56);
  const vx = speed * dir;
  const baseVy = randomBetween(-6, 6);

  const minY = Math.max(76, viewportH * 0.1);
  const maxY = Math.max(minY + 40, viewportH * 0.52);
  const y = randomBetween(minY, maxY);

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
    bobAmplitude: isFar ? 2.0 : randomBetween(2.6, 3.8),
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

  const nearPalette = useMemo(
    () => computeNaturalBirdPalette(atmosphere, false),
    [atmosphere]
  );
  const farPalette = useMemo(
    () => computeNaturalBirdPalette(atmosphere, true),
    [atmosphere]
  );

  const birdsRef = useRef<BirdFlightState[]>([]);
  const nodeRefs = useRef<Map<number, HTMLDivElement>>(new Map());

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReducedMotion(mq.matches);
    syncMotion();
    mq.addEventListener("change", syncMotion);

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const initial = Array.from({ length: safeCount }, (_, idx) =>
      createBird(idx, vw, vh)
    );
    birdsRef.current = initial;
    setBirds(initial);

    if (mq.matches) {
      return () => mq.removeEventListener("change", syncMotion);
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
          b.vx = dir * randomBetween(38, 52);
          b.vy = -26;
          changed = true;
        }
      }
      if (changed) {
        setBirds([...birdsRef.current]);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      mouseX = e.clientX;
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

    let rafId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const elapsedMs = now - startTime;
      const elapsedSec = elapsedMs / 1000;

      const curW = window.innerWidth;
      const curH = window.innerHeight;
      const minY = Math.max(76, curH * 0.09);
      const maxY = Math.max(minY + 40, curH * 0.54);

      let needsSync = false;
      const list = birdsRef.current;

      const cursorInPerchZone =
        mouseX > 32 &&
        mouseX < curW - 32 &&
        mouseY > 76 &&
        mouseY < curH - 28;

      if (cursorInPerchZone) {
        mouseIdleSec += dt;
      } else {
        mouseIdleSec = 0;
      }

      const hasVisitor = list.some((b) => b.mode !== "flying");
      if (mouseIdleSec >= 1.5 && !hasVisitor && cursorInPerchZone) {
        // Prefer the nearest 32px foreground bird so it lands clearly and cleanly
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
          const landX = mouseX - b.size * 0.56;
          const landY = mouseY - birdH * 0.76;
          b.x = landX;
          b.y = landY;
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
            // Unhurried, gentle decelerated approach into a soft landing
            const desiredSpeed = clamp(dist * 1.15, 16, 82);
            const steerLerp = Math.min(1, dt * (dist < 44 ? 6.5 : 3.2));
            const targetVx = (dx / dist) * desiredSpeed;
            const targetVy = (dy / dist) * desiredSpeed;
            b.vx += (targetVx - b.vx) * steerLerp;
            b.vy += (targetVy - b.vy) * steerLerp;
            b.x += b.vx * dt;
            b.y += b.vy * dt;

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

          // Gentle vertical velocity drift + soft sky boundary containment
          const waveVy = Math.sin(elapsedSec * 0.65 + b.seed) * 9;
          let targetVy = b.baseVy + waveVy + (b.isGliding ? 2.5 : -1.0);
          if (b.y < minY) targetVy += (minY - b.y) * 0.6;
          if (b.y > maxY) targetVy -= (b.y - maxY) * 0.6;
          b.vy += (targetVy - b.vy) * Math.min(1, dt * 2.4);

          b.x += b.vx * dt;
          b.y += b.vy * dt;

          // Respawn on opposite screen edge with fresh height, speed & size
          const offMargin = 56;
          if (b.vx > 0 && b.x > curW + offMargin) {
            list[i] = createBird(b.id, curW, curH, "left");
            needsSync = true;
            continue;
          }
          if (b.vx < 0 && b.x < -offMargin) {
            list[i] = createBird(b.id, curW, curH, "right");
            needsSync = true;
            continue;
          }

          b.facingRight = b.vx >= 0;

          // Synchronized wing-stroke vertical bob:
          // cos(0) = +1 (sinks on upstroke), cos(PI) = -1 (rises on downstroke)
          const phaseAngle =
            ((elapsedMs - b.flapDelayMs) / b.flapDurationMs) * Math.PI * 2;
          bobY = b.isGliding
            ? Math.sin(elapsedSec * 1.6 + b.seed) * 1.4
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
      mq.removeEventListener("change", syncMotion);
    };
  }, [safeCount, reducedMotion]);

  if (birds.length === 0) return null;

  return (
    <div
      className="fixed inset-0 z-[4] pointer-events-none select-none overflow-hidden"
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
            position: "fixed",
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
