"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  computeSkyAtmosphere,
  formatHourFloat,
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
  soundEnabled: boolean;
  toggleSound: () => void;
  setScrollProximity: (scrollNorm: number) => void;
}

const NatureThemeContext = createContext<NatureThemeContextValue | null>(null);

function getLocalHourFloat(d = new Date()): number {
  return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
}

interface AudioRig {
  ctx: AudioContext;
  masterGain: GainNode;
  breezeGain: GainNode;
  waterGain: GainNode;
  dayChimeGain: GainNode;
  nightCricketGain: GainNode;
  chirpTimer: number | null;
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
    setHourFloat(getLocalHourFloat());
  }, []);

  useEffect(() => {
    if (timeMode === "live") {
      setHourFloat(getLocalHourFloat());
      const id = window.setInterval(() => {
        setHourFloat(getLocalHourFloat());
      }, 10_000);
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
  }, [timeMode]);

  const applyMixToAudio = useCallback(() => {
    const rig = audioRigRef.current;
    if (!rig) return;

    const h = hourRef.current;
    // Smooth 0..1 daylight curve (high during 7am-6pm, 0 at night)
    const isDay =
      h >= 5.5 && h <= 19.5
        ? Math.sin(((h - 5.5) / 14.0) * Math.PI)
        : 0;
    const isNight = 1 - Math.min(1, isDay * 1.4);

    // Water only swells cleanly as user scrolls near the coastal footer (> 0.45)
    const waterProx = Math.max(
      0,
      Math.min(1, (scrollProxRef.current - 0.42) / 0.55)
    );
    const now = rig.ctx.currentTime;

    rig.breezeGain.gain.setTargetAtTime(
      0.018 + (1 - waterProx) * 0.012,
      now,
      0.25
    );
    rig.waterGain.gain.setTargetAtTime(waterProx * 0.055, now, 0.25);
    rig.dayChimeGain.gain.setTargetAtTime(isDay * 0.35, now, 0.6);
    rig.nightCricketGain.gain.setTargetAtTime(
      isNight * (0.008 + waterProx * 0.006),
      now,
      0.6
    );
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
    setTimeMode("live");
    setHourFloat(getLocalHourFloat());
  }, []);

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

    // Generate seamless 5-second pink/brown organic noise buffer
    const bufferSize = ctx.sampleRate * 5;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.96300 * b1 + white * 0.2965164;
      b2 = 0.57000 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.08;
    }

    // 1. Soft mountain pine breeze bed (gentle, warm, never harsh)
    const breezeSrc = ctx.createBufferSource();
    breezeSrc.buffer = buffer;
    breezeSrc.loop = true;

    const breezeFilter = ctx.createBiquadFilter();
    breezeFilter.type = "bandpass";
    breezeFilter.frequency.value = 340;
    breezeFilter.Q.value = 0.7;

    const breezeLfo = ctx.createOscillator();
    breezeLfo.frequency.value = 0.08;
    const breezeLfoGain = ctx.createGain();
    breezeLfoGain.gain.value = 95;
    breezeLfo.connect(breezeLfoGain);
    breezeLfoGain.connect(breezeFilter.frequency);

    const breezeGain = ctx.createGain();
    breezeGain.gain.value = 0.025;
    breezeSrc.connect(breezeFilter);
    breezeFilter.connect(breezeGain);
    breezeGain.connect(master);
    breezeSrc.start();
    breezeLfo.start();

    // 2. Proximity shoreline water lapping (only audible near lake footer)
    const waterSrc = ctx.createBufferSource();
    waterSrc.buffer = buffer;
    waterSrc.loop = true;

    const waterLp = ctx.createBiquadFilter();
    waterLp.type = "lowpass";
    waterLp.frequency.value = 540;

    const waveLfo = ctx.createOscillator();
    waveLfo.frequency.value = 0.21;
    const waveLfoGain = ctx.createGain();
    waveLfoGain.gain.value = 260;
    waveLfo.connect(waveLfoGain);
    waveLfoGain.connect(waterLp.frequency);

    const waterGain = ctx.createGain();
    waterGain.gain.value = 0;
    waterSrc.connect(waterLp);
    waterLp.connect(waterGain);
    waterGain.connect(master);
    waterSrc.start();
    waveLfo.start();

    // 3. Soft Day Wind-Chime / Distant Songbird Channel
    const dayChimeGain = ctx.createGain();
    dayChimeGain.gain.value = 0;
    dayChimeGain.connect(master);

    // 4. Soft Night Evening Crickets / Meadow Pulse (warm high-Q shimmer)
    const cricketOsc = ctx.createOscillator();
    cricketOsc.type = "sine";
    cricketOsc.frequency.value = 3650;

    const cricketModOsc = ctx.createOscillator();
    cricketModOsc.frequency.value = 3.2;
    const cricketModDepth = ctx.createGain();
    cricketModDepth.gain.value = 0.5;
    const cricketPulse = ctx.createGain();
    cricketPulse.gain.value = 0.5;
    cricketModOsc.connect(cricketModDepth);
    cricketModDepth.connect(cricketPulse.gain);

    const nightCricketGain = ctx.createGain();
    nightCricketGain.gain.value = 0;
    cricketOsc.connect(cricketPulse);
    cricketPulse.connect(nightCricketGain);
    nightCricketGain.connect(master);
    cricketOsc.start();
    cricketModOsc.start();

    // Sparse delicate daytime distant bird/air chime when sound is enabled
    const scheduleBirdChirp = () => {
      const rig = audioRigRef.current;
      if (!rig) return;
      if (soundEnabledRef.current && rig.dayChimeGain.gain.value > 0.05) {
        const t = rig.ctx.currentTime;
        const notes = [1180, 1420, 1680];
        const f0 = notes[Math.floor(Math.random() * notes.length)];
        const osc = rig.ctx.createOscillator();
        const env = rig.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f0, t);
        osc.frequency.exponentialRampToValueAtTime(f0 * 1.18, t + 0.09);
        osc.frequency.exponentialRampToValueAtTime(f0 * 0.94, t + 0.19);
        env.gain.setValueAtTime(0.0001, t);
        env.gain.linearRampToValueAtTime(0.014, t + 0.04);
        env.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
        osc.connect(env);
        env.connect(rig.dayChimeGain);
        osc.start(t);
        osc.stop(t + 0.26);
      }
      rig.chirpTimer = window.setTimeout(
        scheduleBirdChirp,
        4500 + Math.random() * 6500
      );
    };

    const rig: AudioRig = {
      ctx,
      masterGain: master,
      breezeGain,
      waterGain,
      dayChimeGain,
      nightCricketGain,
      chirpTimer: null,
    };
    audioRigRef.current = rig;
    rig.chirpTimer = window.setTimeout(scheduleBirdChirp, 2200);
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
        rig.masterGain.gain.setTargetAtTime(next ? 1 : 0, now, 0.35);
      }
      return next;
    });
  }, [ensureAudioGraph, applyMixToAudio]);

  useEffect(() => {
    return () => {
      const rig = audioRigRef.current;
      if (rig) {
        if (rig.chirpTimer !== null) {
          window.clearTimeout(rig.chirpTimer);
        }
        void rig.ctx.close();
        audioRigRef.current = null;
      }
    };
  }, []);

  const atmosphere = useMemo(() => computeSkyAtmosphere(hourFloat), [hourFloat]);
  const timeLabel = useMemo(() => formatHourFloat(hourFloat), [hourFloat]);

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
        soundEnabled,
        toggleSound,
        setScrollProximity,
      }}
    >
      {children}
    </NatureThemeContext.Provider>
  );
}

export function useNatureTheme() {
  const ctx = useContext(NatureThemeContext);
  if (!ctx) {
    throw new Error("useNatureTheme must be used inside NatureThemeProvider");
  }
  return ctx;
}
