"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  computeSkyAtmosphere,
  formatHourFloat,
  isDarkHour,
  type SkyAtmosphere,
} from "./skyAtmosphere";

export type TimeMode = "live" | "auto" | "manual";

interface NatureThemeContextValue {
  atmosphere: SkyAtmosphere;
  hourFloat: number;
  timeLabel: string;
  timeMode: TimeMode;
  setManualHour: (hour: number) => void;
  setTimeMode: (mode: TimeMode) => void;
  resetToLive: () => void;
  toggleDark: () => void;
  soundEnabled: boolean;
  toggleSound: () => void;
  setScrollProximity: (scrollNorm: number) => void;
}

const NatureThemeContext = createContext<NatureThemeContextValue | null>(null);

/** Kept apart from the rest, which changes with every minute of the sky */
const DarkContext = createContext(false);

/** Set by the header button; also read before the first paint in layout.tsx */
const MODE_KEY = "sky-mode";
const DARK_HOUR = 22;
const LIGHT_HOUR = 12.5;

function readMode(): "dark" | "light" | null {
  try {
    const saved = window.localStorage.getItem(MODE_KEY);
    return saved === "dark" || saved === "light" ? saved : null;
  } catch {
    return null;
  }
}

function saveMode(mode: "dark" | "light" | null) {
  try {
    if (mode) window.localStorage.setItem(MODE_KEY, mode);
    else window.localStorage.removeItem(MODE_KEY);
  } catch {
    // Storage can be blocked; the button still works for this visit
  }
}

function getLocalHourFloat(d = new Date()): number {
  return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
}

interface AudioRig {
  ctx: AudioContext;
  masterGain: GainNode;
  breezeGain: GainNode;
  waterGain: GainNode;
  dayBirdGain: GainNode;
  nightBedGain: GainNode;
  nightCricketGain: GainNode;
  spaceBus: GainNode;
  birdTimer: number | null;
  cricketTimer: number | null;
}

/**
 * Generates a 12-second seamless stereo pink/brown organic noise buffer
 * so wind & lake shore beds sound spacious and completely free of loop clicks.
 */
function createSeamlessStereoNoiseBuffer(ctx: AudioContext): AudioBuffer {
  const durationSec = 12;
  const totalSamples = ctx.sampleRate * durationSec;
  const fadeSamples = Math.floor(ctx.sampleRate * 1.2);
  const buffer = ctx.createBuffer(2, totalSamples, ctx.sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const raw = new Float32Array(totalSamples + fadeSamples);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let brown = 0;
    for (let i = 0; i < raw.length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      const pink = (b0 + b1 + b2 + white * 0.1848) * 0.055;
      brown = (brown + white * 0.02) / 1.02;
      raw[i] = pink * 0.55 + brown * 0.65;
    }

    const out = buffer.getChannelData(ch);
    for (let i = 0; i < totalSamples; i++) {
      if (i < fadeSamples) {
        const t = i / fadeSamples;
        const winIn = Math.sin(t * Math.PI * 0.5);
        const winOut = Math.cos(t * Math.PI * 0.5);
        out[i] = raw[i] * winIn + raw[totalSamples + i] * winOut;
      } else {
        out[i] = raw[i];
      }
    }
  }

  return buffer;
}

export function NatureThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [hourFloat, setHourFloat] = useState<number>(16.8);
  const [timeMode, setTimeMode] = useState<TimeMode>("live");
  const [soundEnabled, setSoundEnabled] = useState(false);

  const audioRigRef = useRef<AudioRig | null>(null);
  const scrollProxRef = useRef(0);
  const hourRef = useRef(hourFloat);
  const soundEnabledRef = useRef(soundEnabled);

  useEffect(() => {
    hourRef.current = hourFloat;
  }, [hourFloat]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    // The real colours are in place after this render; drop the night stand-in (layout.tsx)
    const id = window.setTimeout(() => {
      delete document.documentElement.dataset.skyStart;
    }, 100);
    return () => window.clearTimeout(id);
  }, []);

  /** Follows the visitor's clock, unless they chose dark or light and the clock disagrees */
  const syncSky = useCallback((mode: "dark" | "light" | null) => {
    const local = getLocalHourFloat();
    const follows = !mode || (mode === "dark") === isDarkHour(local);
    setTimeMode(follows ? "live" : "manual");
    setHourFloat(follows ? local : mode === "dark" ? DARK_HOUR : LIGHT_HOUR);
  }, []);

  // Before paint, so coming back to the page after dark never flashes white
  useLayoutEffect(() => {
    if (timeMode === "live") {
      syncSky(readMode());
      const id = window.setInterval(() => syncSky(readMode()), 10_000);
      return () => window.clearInterval(id);
    }

    if (timeMode === "auto") {
      let last = performance.now();
      let raf = 0;
      const step = (now: number) => {
        const dt = Math.min(0.1, (now - last) / 1000);
        last = now;
        setHourFloat((prev) => (prev + dt * 0.5) % 24);
        raf = window.requestAnimationFrame(step);
      };
      raf = window.requestAnimationFrame(step);
      return () => window.cancelAnimationFrame(raf);
    }

    return undefined;
  }, [timeMode, syncSky]);

  const applyMixToAudio = useCallback(() => {
    const rig = audioRigRef.current;
    if (!rig) return;

    const h = hourRef.current;
    const isDay =
      h >= 5.5 && h <= 19.5
        ? Math.sin(((h - 5.5) / 14.0) * Math.PI)
        : 0;
    const isNight = 1 - Math.min(1, isDay * 1.45);

    const waterProx = Math.max(
      0,
      Math.min(1, (scrollProxRef.current - 0.52) / 0.45)
    );
    const now = rig.ctx.currentTime;

    rig.breezeGain.gain.setTargetAtTime(
      isDay * (0.045 + (1 - waterProx) * 0.025) + 0.015,
      now,
      0.4
    );
    rig.waterGain.gain.setTargetAtTime(
      0.014 + waterProx * 0.075,
      now,
      0.4
    );
    rig.dayBirdGain.gain.setTargetAtTime(isDay * 0.72, now, 0.7);
    rig.nightBedGain.gain.setTargetAtTime(isNight * 0.065, now, 0.7);
    rig.nightCricketGain.gain.setTargetAtTime(isNight * 0.55, now, 0.7);
  }, []);

  useEffect(() => {
    applyMixToAudio();
  }, [hourFloat, applyMixToAudio]);

  const setScrollProximity = useCallback(
    (scrollNorm: number) => {
      scrollProxRef.current = scrollNorm;
      if (soundEnabledRef.current) {
        applyMixToAudio();
      }
    },
    [applyMixToAudio]
  );

  const setManualHour = useCallback((hour: number) => {
    setTimeMode("manual");
    setHourFloat(((hour % 24) + 24) % 24);
  }, []);

  const resetToLive = useCallback(() => {
    saveMode(null);
    syncSky(null);
  }, [syncSky]);

  const ensureAudioGraph = useCallback((): AudioRig | null => {
    if (audioRigRef.current) return audioRigRef.current;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    // Subtle acoustic air space bus (warm valley delay trail for birds & crickets)
    const spaceBus = ctx.createGain();
    spaceBus.gain.value = 0.28;
    const echoDelayL = ctx.createDelay(0.6);
    echoDelayL.delayTime.value = 0.19;
    const echoDelayR = ctx.createDelay(0.6);
    echoDelayR.delayTime.value = 0.29;
    const echoTone = ctx.createBiquadFilter();
    echoTone.type = "lowpass";
    echoTone.frequency.value = 1750;
    const echoFb = ctx.createGain();
    echoFb.gain.value = 0.24;
    const merger = ctx.createChannelMerger(2);

    spaceBus.connect(echoTone);
    echoTone.connect(echoDelayL);
    echoTone.connect(echoDelayR);
    echoDelayL.connect(echoFb);
    echoFb.connect(echoDelayR);
    echoDelayL.connect(merger, 0, 0);
    echoDelayR.connect(merger, 0, 1);
    merger.connect(master);

    const noiseBuffer = createSeamlessStereoNoiseBuffer(ctx);

    // 1. Warm Mountain Pine Breeze Bed (dual subtle gust LFOs for natural swell)
    const breezeSrc = ctx.createBufferSource();
    breezeSrc.buffer = noiseBuffer;
    breezeSrc.loop = true;

    const breezeLp = ctx.createBiquadFilter();
    breezeLp.type = "lowpass";
    breezeLp.frequency.value = 390;

    const breezeLfo = ctx.createOscillator();
    breezeLfo.frequency.value = 0.055;
    const breezeLfoGain = ctx.createGain();
    breezeLfoGain.gain.value = 135;
    breezeLfo.connect(breezeLfoGain);
    breezeLfoGain.connect(breezeLp.frequency);

    const breezeGain = ctx.createGain();
    breezeGain.gain.value = 0.04;
    breezeSrc.connect(breezeLp);
    breezeLp.connect(breezeGain);
    breezeGain.connect(master);
    breezeSrc.start();
    breezeLfo.start();

    // 2. Soft Lake Shore Water & Distant Surf Swell (7.5s slow wave breathing)
    const waterSrc = ctx.createBufferSource();
    waterSrc.buffer = noiseBuffer;
    waterSrc.loop = true;

    const waterLp = ctx.createBiquadFilter();
    waterLp.type = "lowpass";
    waterLp.frequency.value = 460;

    const waveLfo = ctx.createOscillator();
    waveLfo.frequency.value = 0.13;
    const waveLfoGain = ctx.createGain();
    waveLfoGain.gain.value = 210;
    waveLfo.connect(waveLfoGain);
    waveLfoGain.connect(waterLp.frequency);

    const waterGain = ctx.createGain();
    waterGain.gain.value = 0.015;
    waterSrc.connect(waterLp);
    waterLp.connect(waterGain);
    waterGain.connect(master);
    waterSrc.start();
    waveLfo.start();

    // 3. Soft Morning & Daytime Songbirds Bus (routed dry + distant valley air reverb)
    const dayBirdGain = ctx.createGain();
    dayBirdGain.gain.value = 0;
    dayBirdGain.connect(master);
    dayBirdGain.connect(spaceBus);

    // 4. Deep Velvet Night Stillness Bed (ultra-warm hushed low-passed night air)
    const nightSrc = ctx.createBufferSource();
    nightSrc.buffer = noiseBuffer;
    nightSrc.loop = true;
    const nightAirLp = ctx.createBiquadFilter();
    nightAirLp.type = "lowpass";
    nightAirLp.frequency.value = 195;
    const nightBedGain = ctx.createGain();
    nightBedGain.gain.value = 0;
    nightSrc.connect(nightAirLp);
    nightAirLp.connect(nightBedGain);
    nightBedGain.connect(master);
    nightSrc.start();

    // 5. Night Cricket Bus (episodic distant stereo cricket bursts, never a continuous beep)
    const nightCricketGain = ctx.createGain();
    nightCricketGain.gain.value = 0;
    nightCricketGain.connect(master);
    nightCricketGain.connect(spaceBus);

    // Soft natural daytime songbird phrases (gentle breathy warble, sparse intervals)
    const scheduleBirdPhrase = () => {
      const rig = audioRigRef.current;
      if (!rig) return;
      if (soundEnabledRef.current && rig.dayBirdGain.gain.value > 0.06) {
        const t = rig.ctx.currentTime;
        const motifs = [
          [
            { f0: 1560, f1: 1840, dur: 0.16, delay: 0 },
            { f0: 1780, f1: 1480, dur: 0.22, delay: 0.24 },
          ],
          [
            { f0: 1920, f1: 2180, dur: 0.13, delay: 0 },
            { f0: 2140, f1: 2380, dur: 0.12, delay: 0.19 },
            { f0: 2220, f1: 1860, dur: 0.24, delay: 0.36 },
          ],
          [
            { f0: 1380, f1: 1620, dur: 0.22, delay: 0 },
            { f0: 1540, f1: 1340, dur: 0.26, delay: 0.34 },
          ],
        ];
        const motif = motifs[Math.floor(Math.random() * motifs.length)];
        const pan = (Math.random() * 2 - 1) * 0.65;
        const panner = rig.ctx.createStereoPanner();
        panner.pan.setValueAtTime(pan, t);
        const warmLp = rig.ctx.createBiquadFilter();
        warmLp.type = "lowpass";
        warmLp.frequency.setValueAtTime(2450, t);
        panner.connect(warmLp);
        warmLp.connect(rig.dayBirdGain);

        for (const note of motif) {
          const ns = t + note.delay;
          const osc = rig.ctx.createOscillator();
          const vib = rig.ctx.createOscillator();
          const vibGain = rig.ctx.createGain();
          const env = rig.ctx.createGain();

          osc.type = "triangle";
          osc.frequency.setValueAtTime(note.f0, ns);
          osc.frequency.exponentialRampToValueAtTime(note.f1, ns + note.dur);

          vib.frequency.setValueAtTime(34 + Math.random() * 14, ns);
          vibGain.gain.setValueAtTime(22, ns);
          vib.connect(vibGain);
          vibGain.connect(osc.frequency);

          env.gain.setValueAtTime(0.0001, ns);
          env.gain.linearRampToValueAtTime(0.011, ns + 0.045);
          env.gain.exponentialRampToValueAtTime(0.0001, ns + note.dur);

          osc.connect(env);
          env.connect(panner);
          osc.start(ns);
          vib.start(ns);
          osc.stop(ns + note.dur + 0.03);
          vib.stop(ns + note.dur + 0.03);
        }
      }
      rig.birdTimer = window.setTimeout(
        scheduleBirdPhrase,
        4600 + Math.random() * 6800
      );
    };

    // Soft sparse evening/night field crickets (quiet 3-4 pulse distant trill every 3-7s)
    const scheduleCricketBurst = () => {
      const rig = audioRigRef.current;
      if (!rig) return;
      if (soundEnabledRef.current && rig.nightCricketGain.gain.value > 0.05) {
        const t = rig.ctx.currentTime;
        const pulses = 3 + Math.floor(Math.random() * 2);
        const carrier = 3550 + Math.random() * 480;
        const pan = (Math.random() * 2 - 1) * 0.72;

        const panner = rig.ctx.createStereoPanner();
        panner.pan.setValueAtTime(pan, t);
        const bp = rig.ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(carrier, t);
        bp.Q.setValueAtTime(2.6, t);
        panner.connect(bp);
        bp.connect(rig.nightCricketGain);

        for (let i = 0; i < pulses; i++) {
          const ps = t + i * 0.068;
          const osc = rig.ctx.createOscillator();
          const env = rig.ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(carrier, ps);
          osc.frequency.linearRampToValueAtTime(carrier * 0.985, ps + 0.036);

          env.gain.setValueAtTime(0.0001, ps);
          env.gain.linearRampToValueAtTime(0.0075, ps + 0.012);
          env.gain.exponentialRampToValueAtTime(0.0001, ps + 0.042);

          osc.connect(env);
          env.connect(panner);
          osc.start(ps);
          osc.stop(ps + 0.05);
        }
      }
      rig.cricketTimer = window.setTimeout(
        scheduleCricketBurst,
        2900 + Math.random() * 4400
      );
    };

    const rig: AudioRig = {
      ctx,
      masterGain: master,
      breezeGain,
      waterGain,
      dayBirdGain,
      nightBedGain,
      nightCricketGain,
      spaceBus,
      birdTimer: null,
      cricketTimer: null,
    };
    audioRigRef.current = rig;
    rig.birdTimer = window.setTimeout(scheduleBirdPhrase, 1800);
    rig.cricketTimer = window.setTimeout(scheduleCricketBurst, 2400);
    return rig;
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEnabledRef.current = next;
      const rig = ensureAudioGraph();
      if (rig) {
        if (rig.ctx.state === "suspended") {
          void rig.ctx.resume();
        }
        applyMixToAudio();
        const now = rig.ctx.currentTime;
        rig.masterGain.gain.cancelScheduledValues(now);
        rig.masterGain.gain.setTargetAtTime(next ? 1 : 0, now, 0.45);
      }
      return next;
    });
  }, [ensureAudioGraph, applyMixToAudio]);

  useEffect(() => {
    return () => {
      const rig = audioRigRef.current;
      if (rig) {
        if (rig.birdTimer !== null) window.clearTimeout(rig.birdTimer);
        if (rig.cricketTimer !== null) window.clearTimeout(rig.cricketTimer);
        void rig.ctx.close();
        audioRigRef.current = null;
      }
    };
  }, []);

  const atmosphere = useMemo(() => computeSkyAtmosphere(hourFloat), [hourFloat]);
  const timeLabel = useMemo(() => formatHourFloat(hourFloat), [hourFloat]);
  const isDark = !atmosphere.isDayTextDark;

  const toggleDark = useCallback(() => {
    const mode = isDark ? "light" : "dark";
    saveMode(mode);
    syncSky(mode);
  }, [isDark, syncSky]);

  return (
    <NatureThemeContext.Provider
      value={{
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
        setScrollProximity,
      }}
    >
      <DarkContext.Provider value={isDark}>{children}</DarkContext.Provider>
    </NatureThemeContext.Provider>
  );
}

/** Whether the page is in its night colours. Only changes when day turns to night. */
export function useIsDark() {
  return useContext(DarkContext);
}

export function useNatureTheme() {
  const ctx = useContext(NatureThemeContext);
  if (!ctx) {
    throw new Error("useNatureTheme must be used inside NatureThemeProvider");
  }
  return ctx;
}
