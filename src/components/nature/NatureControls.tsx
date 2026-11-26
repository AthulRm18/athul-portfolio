"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  Volume2,
  VolumeX,
  Sun,
  Sunset,
  Moon,
  ChevronDown,
  RotateCcw,
  Play,
  Pause,
  X,
} from "lucide-react";
import { useNatureTheme } from "./NatureThemeContext";
import type { DayPhase } from "./skyAtmosphere";

function PhaseIcon({ phase }: { phase: DayPhase }) {
  if (phase === "Dawn" || phase === "Golden Hour" || phase === "Dusk") {
    return <Sunset className="w-3.5 h-3.5" />;
  }
  if (phase === "Night") {
    return <Moon className="w-3.5 h-3.5" />;
  }
  return <Sun className="w-3.5 h-3.5" />;
}

export function NatureControls() {
  const {
    atmosphere,
    hourFloat,
    timeLabel,
    timeMode,
    setManualHour,
    setTimeMode,
    resetToLive,
    soundEnabled,
    toggleSound,
  } = useNatureTheme();

  const [open, setOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const dialRef = useRef<SVGSVGElement>(null);
  const draggingRef = useRef(false);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  // Map pointer coordinates on the semicircular 24h dial to hourFloat (0..24)
  const updateHourFromPointer = useCallback(
    (clientX: number, clientY: number) => {
      const svg = dialRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.88;
      const dx = clientX - cx;
      const dy = cy - clientY; // upward is positive

      // Angle across upper semicircle: left = PI (0h), top = PI/2 (12h), right = 0 (24h)
      let ang = Math.atan2(Math.max(0, dy), dx);
      if (dy < -12) {
        ang = dx < 0 ? Math.PI : 0;
      }
      const norm = 1 - Math.max(0, Math.min(Math.PI, ang)) / Math.PI;
      setManualHour(norm * 24);
    },
    [setManualHour]
  );

  // Semicircle ticks for 24h dial
  const tickCount = 48;
  const radius = 84;
  const centerX = 110;
  const centerY = 104;
  const needleAngle = Math.PI * (1 - hourFloat / 24); // PI (left/0h) -> 0 (right/24h)
  const needleTipX = centerX + Math.cos(needleAngle) * (radius - 20);
  const needleTipY = centerY - Math.sin(needleAngle) * (radius - 20);

  return (
    <div className="flex items-center gap-1.5 sm:gap-2 relative" ref={popoverRef}>
      {/* Sound Toggle */}
      <button
        type="button"
        onClick={toggleSound}
        aria-label={soundEnabled ? "Mute ambient breeze" : "Unmute ambient breeze"}
        title={soundEnabled ? "Mute ambience" : "Play soft breeze"}
        className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--sky-border)] bg-[var(--sky-chip)] text-[var(--sky-fg)] backdrop-blur-md transition-colors hover:bg-[var(--sky-card-hover)] cursor-pointer"
      >
        {soundEnabled ? (
          <Volume2 className="w-3.5 h-3.5" />
        ) : (
          <VolumeX className="w-3.5 h-3.5 opacity-75" />
        )}
      </button>

      {/* Time Dial Trigger Pill */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Open sun and time controls"
        className="flex h-8 items-center gap-1.5 rounded-full border border-[var(--sky-border)] bg-[var(--sky-chip)] px-2.5 sm:px-3 text-[11px] sm:text-[12px] font-medium text-[var(--sky-fg)] backdrop-blur-md transition-colors hover:bg-[var(--sky-card-hover)] cursor-pointer"
      >
        <PhaseIcon phase={atmosphere.phase} />
        <span className="hidden sm:inline opacity-75">
          {timeMode === "auto" ? "Auto" : timeMode === "live" ? "Live" : "Custom"}
        </span>
        <span className="hidden sm:inline opacity-45">·</span>
        <span className="tabular-nums">{timeLabel}</span>
        <ChevronDown
          className={`w-3 h-3 opacity-65 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Interactive 24-Hour Sun Dial Popover */}
      {open && (
        <div className="absolute right-0 top-10 w-[min(calc(100vw-2rem),17.5rem)] rounded-2xl border border-white/15 bg-slate-950/85 p-4 text-slate-100 backdrop-blur-xl shadow-2xl z-50">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs font-semibold tracking-tight text-white/90">
              Sun &amp; Time Dial
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={resetToLive}
                title="Sync to local time"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/75 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close time dial"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/75 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Semicircular Draggable 24h Dial */}
          <div className="relative flex flex-col items-center select-none touch-none">
            <svg
              ref={dialRef}
              viewBox="0 0 220 118"
              className="w-full max-w-[220px] cursor-grab active:cursor-grabbing"
              onPointerDown={(e) => {
                draggingRef.current = true;
                e.currentTarget.setPointerCapture(e.pointerId);
                updateHourFromPointer(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (draggingRef.current) {
                  updateHourFromPointer(e.clientX, e.clientY);
                }
              }}
              onPointerUp={() => {
                draggingRef.current = false;
              }}
              onPointerCancel={() => {
                draggingRef.current = false;
              }}
            >
              {/* Color-coded 24h ticks */}
              {Array.from({ length: tickCount + 1 }, (_, i) => {
                const frac = i / tickCount;
                const ang = Math.PI * (1 - frac);
                const isMajor = i % 6 === 0;
                const rIn = isMajor ? radius - 10 : radius - 5;
                const rOut = radius;
                const x1 = centerX + Math.cos(ang) * rIn;
                const y1 = centerY - Math.sin(ang) * rIn;
                const x2 = centerX + Math.cos(ang) * rOut;
                const y2 = centerY - Math.sin(ang) * rOut;

                const h = frac * 24;
                let stroke = "rgba(120, 165, 235, 0.45)";
                if (h >= 5 && h < 7.5) stroke = "rgba(255, 175, 110, 0.75)";
                else if (h >= 7.5 && h < 16.5) stroke = "rgba(135, 206, 250, 0.75)";
                else if (h >= 16.5 && h < 19.5) stroke = "rgba(255, 145, 90, 0.8)";

                return (
                  <line
                    key={i}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={stroke}
                    strokeWidth={isMajor ? 1.8 : 1.1}
                    strokeLinecap="round"
                  />
                );
              })}

              {/* Inner track arc */}
              <path
                d={`M ${centerX - (radius - 13)} ${centerY} A ${radius - 13} ${
                  radius - 13
                } 0 0 1 ${centerX + (radius - 13)} ${centerY}`}
                fill="none"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="1"
              />

              {/* Pointer triangle */}
              <polygon
                points={`${needleTipX},${needleTipY} ${
                  needleTipX - Math.cos(needleAngle + 0.22) * 12
                },${needleTipY + Math.sin(needleAngle + 0.22) * 12} ${
                  needleTipX - Math.cos(needleAngle - 0.22) * 12
                },${needleTipY + Math.sin(needleAngle - 0.22) * 12}`}
                fill="#ffffff"
              />
            </svg>

            {/* Center Time & Phase readout */}
            <div className="-mt-9 text-center pointer-events-none">
              <div className="text-lg font-semibold tracking-tight text-white tabular-nums">
                {timeLabel}
              </div>
              <div className="text-[11px] text-white/60">
                {atmosphere.phase}
              </div>
            </div>
          </div>

          {/* Mode Controls: Auto-Move vs Live Local Time */}
          <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() =>
                setTimeMode(timeMode === "auto" ? "live" : "auto")
              }
              className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-medium border transition-colors cursor-pointer ${
                timeMode === "auto"
                  ? "border-amber-300/40 bg-amber-300/15 text-amber-200"
                  : "border-white/12 bg-white/5 text-white/80 hover:bg-white/10"
              }`}
            >
              {timeMode === "auto" ? (
                <>
                  <Pause className="w-3 h-3" />
                  Auto-moving
                </>
              ) : (
                <>
                  <Play className="w-3 h-3" />
                  Auto-move sun
                </>
              )}
            </button>

            <button
              type="button"
              onClick={resetToLive}
              className={`inline-flex items-center justify-center rounded-lg px-2.5 py-1.5 text-[11px] font-medium border transition-colors cursor-pointer ${
                timeMode === "live"
                  ? "border-sky-300/40 bg-sky-300/15 text-sky-200"
                  : "border-white/12 bg-white/5 text-white/75 hover:bg-white/10"
              }`}
            >
              Live clock
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
