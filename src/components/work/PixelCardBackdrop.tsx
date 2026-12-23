"use client";

import { useEffect, useRef } from "react";
import type { CardTheme } from "@/components/work/cardThemes";

const BAYER_4X4 = [
  0 / 16, 8 / 16, 2 / 16, 10 / 16,
  12 / 16, 4 / 16, 14 / 16, 6 / 16,
  3 / 16, 11 / 16, 1 / 16, 9 / 16,
  15 / 16, 7 / 16, 13 / 16, 5 / 16,
];

/** The dithered time-of-day wash behind a project screenshot */
export function PixelCardBackdrop({ theme }: { theme: CardTheme }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const gw = 68;
    const gh = 68;
    canvas.width = gw;
    canvas.height = gh;
    const img = ctx.createImageData(gw, gh);
    const data = img.data;

    for (let py = 0; py < gh; py++) {
      const ny = py / (gh - 1);
      for (let px = 0; px < gw; px++) {
        const nx = px / (gw - 1);
        const bayer = BAYER_4X4[(py & 3) * 4 + (px & 3)];

        // Subtle Bayer-quantized sky wash + soft pastel bloom matching Hero dither
        const vQuant = Math.min(1, Math.floor(ny * 8 + bayer) / 8);
        const dx = nx - 0.5;
        const dy = ny - 0.4;
        const radial = Math.max(0, 1 - Math.hypot(dx, dy) / 0.58);
        const glowStep = Math.floor(radial * radial * 5 + bayer) / 5;
        const glowMix = glowStep * 0.36;

        const r =
          theme.topRgb[0] + (theme.bottomRgb[0] - theme.topRgb[0]) * vQuant;
        const g =
          theme.topRgb[1] + (theme.bottomRgb[1] - theme.topRgb[1]) * vQuant;
        const b =
          theme.topRgb[2] + (theme.bottomRgb[2] - theme.topRgb[2]) * vQuant;

        const idx = (py * gw + px) * 4;
        data[idx] = Math.round(r + (theme.glowRgb[0] - r) * glowMix);
        data[idx + 1] = Math.round(g + (theme.glowRgb[1] - g) * glowMix);
        data[idx + 2] = Math.round(b + (theme.glowRgb[2] - b) * glowMix);
        data[idx + 3] = 255;
      }
    }

    ctx.putImageData(img, 0, 0);
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{ imageRendering: "pixelated" }}
    />
  );
}
