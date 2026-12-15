"use client";

import { useState, useRef, useEffect } from "react";
import {
  Volume2,
  VolumeX,
  Sun,
  Moon,
  ChevronDown,
  RotateCcw,
  Play,
  Pause,
  X,
} from "lucide-react";
import { useNatureTheme } from "./NatureThemeContext";
import CometDial from "@/components/ui/CometDial";

export function NatureControls() {
  const {
    atmosphere,
    hourFloat,
    timeLabel,
    timeMode,
    setManualHour,
    setTimeMode,
    resetToLive,
    toggleDark,
    soundEnabled,
    toggleSound,
  } = useNatureTheme();

  const [open, setOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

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

  const isLightSky = atmosphere.isDayTextDark;

  return (
    <div className="flex items-center gap-1.5 sm:gap-2 relative" ref={popoverRef}>
      {/* Sound Toggle */}
      <button
        type="button"
        onClick={toggleSound}
        aria-label={soundEnabled ? "Mute ambient breeze" : "Unmute ambient breeze"}
        title={soundEnabled ? "Mute ambience" : "Play ambient sound"}
        className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--sky-chip)] text-[var(--sky-fg)] backdrop-blur-md shadow-[0_2px_10px_rgba(15,23,42,0.10)] transition-colors hover:bg-[var(--sky-card-hover)] cursor-pointer"
      >
        {soundEnabled ? (
          <Volume2 className="w-3.5 h-3.5" />
        ) : (
          <VolumeX className="w-3.5 h-3.5 opacity-75" />
        )}
      </button>

      {/* Dark / light: moves the whole page to night or back to day */}
      <button
        type="button"
        onClick={toggleDark}
        aria-label={isLightSky ? "Switch to dark mode" : "Switch to light mode"}
        title={isLightSky ? "Dark mode" : "Light mode"}
        className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--sky-chip)] text-[var(--sky-fg)] backdrop-blur-md shadow-[0_2px_10px_rgba(15,23,42,0.10)] transition-colors hover:bg-[var(--sky-card-hover)] cursor-pointer"
      >
        {isLightSky ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
      </button>

      {/* Time Dial Trigger Pill: fixed width, so its changing text never pushes the buttons beside it */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Open sun and time controls"
        className="flex h-8 w-[92px] sm:w-[160px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--sky-chip)] text-[11px] sm:text-[12px] font-medium text-[var(--sky-fg)] backdrop-blur-md shadow-[0_2px_10px_rgba(15,23,42,0.10)] transition-colors hover:bg-[var(--sky-card-hover)] cursor-pointer"
      >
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

      {/* Translucent Sun & Time Dial Popover using ReactBits CometDial */}
      {open && (
        <div
          className={`absolute right-0 top-10 w-[min(calc(100vw-2rem),17rem)] rounded-2xl border p-4 backdrop-blur-2xl z-50 transition-colors duration-300 ${
            isLightSky
              ? "border-white/50 bg-white/30 text-slate-900 shadow-[0_24px_56px_rgba(15,23,42,0.16)]"
              : "border-white/20 bg-slate-950/40 text-slate-50 shadow-[0_24px_56px_rgba(0,0,0,0.48)]"
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-medium opacity-90">
              Sun &amp; Time Dial
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={resetToLive}
                title="Sync to local time"
                aria-label="Sync to local time"
                className={`flex h-7 w-7 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                  isLightSky
                    ? "border-slate-900/12 bg-white/35 text-slate-800 hover:bg-white/60"
                    : "border-white/15 bg-white/10 text-white/80 hover:bg-white/20"
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close time dial"
                className={`flex h-7 w-7 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                  isLightSky
                    ? "border-slate-900/12 bg-white/35 text-slate-800 hover:bg-white/60"
                    : "border-white/15 bg-white/10 text-white/80 hover:bg-white/20"
                }`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex justify-center py-1">
            <CometDial
              value={hourFloat}
              min={0}
              max={24}
              step={0.1}
              size={172}
              sweep={270}
              thickness={4.5}
              cometReach={135}
              cometWidth={9}
              label="Sun and time dial"
              ink={isLightSky ? "#0f172a" : "#e2e8f0"}
              accent={isLightSky ? "#1d4ed8" : "#fbbf24"}
              onChange={(val) => setManualHour(val)}
              renderCenter={
                <div className="text-center select-none">
                  <div className="text-lg font-semibold tracking-tight tabular-nums leading-tight">
                    {timeLabel}
                  </div>
                  <div className="mt-0.5 text-[11px] font-medium opacity-70">
                    {atmosphere.phase}
                  </div>
                </div>
              }
            />
          </div>

          {/* Centered clean borderless Auto-move toggle */}
          <div className="mt-1 flex justify-center">
            <button
              type="button"
              onClick={() =>
                setTimeMode(timeMode === "auto" ? "live" : "auto")
              }
              className="inline-flex items-center justify-center gap-1.5 px-2 py-1 text-xs font-medium opacity-85 hover:opacity-100 transition-opacity cursor-pointer"
            >
              {timeMode === "auto" ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pause sun</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>Auto-move sun</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
