export type DayPhase =
  | "Night"
  | "Dawn"
  | "Morning"
  | "Midday"
  | "Afternoon"
  | "Golden Hour"
  | "Dusk";

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface SkyAtmosphere {
  hourFloat: number;
  phase: DayPhase;
  isDayTextDark: boolean;
  sunElevation: number;
  sunX: number;
  sunY: number;
  moonX: number;
  moonY: number;
  sunAlpha: number;
  moonAlpha: number;
  skyTop: RGB;
  skyMid: RGB;
  skyHorizon: RGB;
  sunColor: RGB;
  moonColor: RGB;
  sunGlow: RGB;
  cloudColor: RGB;
  cloudAlpha: number;
  seaDeep: RGB;
  seaShallow: RGB;
  silhouette: RGB;
  grassColor: RGB;
  birdRgba: string;
  ditherDotRgb: string;
  cssVars: Record<string, string>;
}

interface Keyframe {
  hour: number;
  skyTop: RGB;
  skyMid: RGB;
  skyHorizon: RGB;
  sunColor: RGB;
  sunGlow: RGB;
  cloudColor: RGB;
  cloudAlpha: number;
  seaDeep: RGB;
  seaShallow: RGB;
  silhouette: RGB;
  grassColor: RGB;
}

function hex(h: string): RGB {
  const clean = h.replace("#", "");
  return {
    r: parseInt(clean.slice(0, 2), 16) / 255,
    g: parseInt(clean.slice(2, 4), 16) / 255,
    b: parseInt(clean.slice(4, 6), 16) / 255,
  };
}

function lerpNum(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpRgb(a: RGB, b: RGB, t: number): RGB {
  return {
    r: lerpNum(a.r, b.r, t),
    g: lerpNum(a.g, b.g, t),
    b: lerpNum(a.b, b.b, t),
  };
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function toCssRgb(c: RGB, alpha = 1): string {
  const r = Math.round(Math.max(0, Math.min(1, c.r)) * 255);
  const g = Math.round(Math.max(0, Math.min(1, c.g)) * 255);
  const b = Math.round(Math.max(0, Math.min(1, c.b)) * 255);
  return alpha >= 1 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const KEYFRAMES: Keyframe[] = [
  {
    hour: 0.0,
    skyTop: hex("#0b1326"),
    skyMid: hex("#152342"),
    skyHorizon: hex("#263d69"),
    sunColor: hex("#dce9ff"),
    sunGlow: hex("#577cc2"),
    cloudColor: hex("#546ea3"),
    cloudAlpha: 0.38,
    seaDeep: hex("#081326"),
    seaShallow: hex("#1a3258"),
    silhouette: hex("#101b33"),
    grassColor: hex("#1a3b34"),
  },
  {
    hour: 5.0,
    skyTop: hex("#172244"),
    skyMid: hex("#49426b"),
    skyHorizon: hex("#c47968"),
    sunColor: hex("#ffb07a"),
    sunGlow: hex("#e87c58"),
    cloudColor: hex("#d99a84"),
    cloudAlpha: 0.34,
    seaDeep: hex("#121a34"),
    seaShallow: hex("#4c3c5c"),
    silhouette: hex("#1d2038"),
    grassColor: hex("#37573d"),
  },
  {
    hour: 6.4,
    skyTop: hex("#386ba6"),
    skyMid: hex("#b5989c"),
    skyHorizon: hex("#ffd096"),
    sunColor: hex("#fff2c7"),
    sunGlow: hex("#ffae5c"),
    cloudColor: hex("#ffe3bc"),
    cloudAlpha: 0.44,
    seaDeep: hex("#1c4668"),
    seaShallow: hex("#728c9c"),
    silhouette: hex("#1c3242"),
    grassColor: hex("#54854a"),
  },
  {
    hour: 9.0,
    skyTop: hex("#347bc4"),
    skyMid: hex("#6caee6"),
    skyHorizon: hex("#b9dbf5"),
    sunColor: hex("#ffe79e"),
    sunGlow: hex("#ffd584"),
    cloudColor: hex("#ffffff"),
    cloudAlpha: 0.72,
    seaDeep: hex("#124f78"),
    seaShallow: hex("#4998bd"),
    silhouette: hex("#1e4552"),
    grassColor: hex("#68a64e"),
  },
  {
    hour: 12.5,
    skyTop: hex("#2f74bf"),
    skyMid: hex("#67ace8"),
    skyHorizon: hex("#b7dcf5"),
    sunColor: hex("#ffeaa8"),
    sunGlow: hex("#ffd78a"),
    cloudColor: hex("#ffffff"),
    cloudAlpha: 0.70,
    seaDeep: hex("#0e4b75"),
    seaShallow: hex("#4295bf"),
    silhouette: hex("#1d4554"),
    grassColor: hex("#6cad51"),
  },
  {
    hour: 16.5,
    skyTop: hex("#3a72b6"),
    skyMid: hex("#87aed4"),
    skyHorizon: hex("#e8cca2"),
    sunColor: hex("#ffdf8c"),
    sunGlow: hex("#ffbe6b"),
    cloudColor: hex("#fff2dc"),
    cloudAlpha: 0.66,
    seaDeep: hex("#14466e"),
    seaShallow: hex("#588ba3"),
    silhouette: hex("#223e4d"),
    grassColor: hex("#619449"),
  },
  {
    hour: 18.2,
    skyTop: hex("#364d7d"),
    skyMid: hex("#cf794e"),
    skyHorizon: hex("#ffb457"),
    sunColor: hex("#ffeb99"),
    sunGlow: hex("#ff8833"),
    cloudColor: hex("#ffd094"),
    cloudAlpha: 0.56,
    seaDeep: hex("#243154"),
    seaShallow: hex("#995d4e"),
    silhouette: hex("#26273d"),
    grassColor: hex("#4a6b3d"),
  },
  {
    hour: 19.4,
    skyTop: hex("#1b2547"),
    skyMid: hex("#574166"),
    skyHorizon: hex("#bf624c"),
    sunColor: hex("#ff8e59"),
    sunGlow: hex("#d9533f"),
    cloudColor: hex("#b56d65"),
    cloudAlpha: 0.34,
    seaDeep: hex("#121a33"),
    seaShallow: hex("#4d354d"),
    silhouette: hex("#181e33"),
    grassColor: hex("#2f523a"),
  },
  {
    hour: 21.0,
    skyTop: hex("#0d162e"),
    skyMid: hex("#162647"),
    skyHorizon: hex("#263d69"),
    sunColor: hex("#dce9ff"),
    sunGlow: hex("#577cc2"),
    cloudColor: hex("#546ea3"),
    cloudAlpha: 0.38,
    seaDeep: hex("#081326"),
    seaShallow: hex("#1a3258"),
    silhouette: hex("#101b33"),
    grassColor: hex("#1a3b34"),
  },
  {
    hour: 24.0,
    skyTop: hex("#0b1326"),
    skyMid: hex("#152342"),
    skyHorizon: hex("#263d69"),
    sunColor: hex("#dce9ff"),
    sunGlow: hex("#577cc2"),
    cloudColor: hex("#546ea3"),
    cloudAlpha: 0.38,
    seaDeep: hex("#081326"),
    seaShallow: hex("#1a3258"),
    silhouette: hex("#101b33"),
    grassColor: hex("#1a3b34"),
  },
];

export function getDayPhase(hour: number): DayPhase {
  if (hour >= 5 && hour < 7) return "Dawn";
  if (hour >= 7 && hour < 11) return "Morning";
  if (hour >= 11 && hour < 15.5) return "Midday";
  if (hour >= 15.5 && hour < 17.4) return "Afternoon";
  if (hour >= 17.4 && hour < 19.0) return "Golden Hour";
  if (hour >= 19.0 && hour < 20.5) return "Dusk";
  return "Night";
}

export function formatHourFloat(hourFloat: number): string {
  const hNorm = ((hourFloat % 24) + 24) % 24;
  const totalMinutes = Math.round(hNorm * 60) % 1440;
  const h24 = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  const suffix = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(mins).padStart(2, "0")} ${suffix}`;
}

export function computeSkyAtmosphere(rawHour: number): SkyAtmosphere {
  const hourFloat = ((rawHour % 24) + 24) % 24;

  let k0 = KEYFRAMES[0];
  let k1 = KEYFRAMES[KEYFRAMES.length - 1];
  for (let i = 0; i < KEYFRAMES.length - 1; i++) {
    if (hourFloat >= KEYFRAMES[i].hour && hourFloat <= KEYFRAMES[i + 1].hour) {
      k0 = KEYFRAMES[i];
      k1 = KEYFRAMES[i + 1];
      break;
    }
  }
  const span = Math.max(0.0001, k1.hour - k0.hour);
  const rawT = (hourFloat - k0.hour) / span;
  const t = rawT * rawT * (3 - 2 * rawT);

  const skyTop = lerpRgb(k0.skyTop, k1.skyTop, t);
  const skyMid = lerpRgb(k0.skyMid, k1.skyMid, t);
  const skyHorizon = lerpRgb(k0.skyHorizon, k1.skyHorizon, t);
  const sunColor = lerpRgb(k0.sunColor, k1.sunColor, t);
  const sunGlow = lerpRgb(k0.sunGlow, k1.sunGlow, t);
  const cloudColor = lerpRgb(k0.cloudColor, k1.cloudColor, t);
  const cloudAlpha = lerpNum(k0.cloudAlpha, k1.cloudAlpha, t);
  const seaDeep = lerpRgb(k0.seaDeep, k1.seaDeep, t);
  const seaShallow = lerpRgb(k0.seaShallow, k1.seaShallow, t);
  const silhouette = lerpRgb(k0.silhouette, k1.silhouette, t);
  const grassColor = lerpRgb(k0.grassColor, k1.grassColor, t);

  // Continuous 24h circular solar orbit:
  // 6:00 AM -> rises at east/left (sunX = -0.32, sunY = 0)
  // 12:00 PM -> high zenith (sunX = 0, sunY = +0.28)
  // 6:00 PM -> sets at west/right (sunX = +0.32, sunY = 0)
  // Night -> sinks smoothly below the horizon (-0.28) while Moon rises on opposite arc!
  const sunAngle = ((hourFloat - 6.0) / 24.0) * Math.PI * 2;
  const sunX = -Math.cos(sunAngle) * 0.30;
  const sunY = Math.sin(sunAngle) * 0.28;
  const sunAlpha = smoothstep(-0.06, 0.04, sunY);
  const sunElevation = Math.sin(sunAngle);

  // Moon follows the opposite 24h orbital phase (rises ~6:30 PM on left, peaks at midnight, sets ~5:30 AM on right)
  const moonAngle = ((hourFloat - 18.0) / 24.0) * Math.PI * 2;
  const moonX = -Math.cos(moonAngle) * 0.21;
  const moonY = Math.sin(moonAngle) * 0.23;
  const moonAlpha = smoothstep(-0.05, 0.04, moonY);
  const moonColor = lerpRgb(hex("#e4eeff"), hex("#f5dec8"), smoothstep(-0.15, 0.05, sunY) * 0.45);

  const midLum =
    0.2126 * skyMid.r + 0.7152 * skyMid.g + 0.0722 * skyMid.b;
  const isDayTextDark = midLum > 0.44;

  const accentMix = lerpRgb(sunGlow, sunColor, 0.35);
  const headerBase = lerpRgb(skyTop, skyMid, 0.55);
  const cardDarkBase = lerpRgb(seaDeep, silhouette, 0.45);

  const cssVars: Record<string, string> = isDayTextDark
    ? {
        "--sky-fg": "#0f172a",
        "--sky-muted": "rgba(15, 23, 42, 0.84)",
        "--sky-dim": "rgba(15, 23, 42, 0.72)",
        "--sky-card": "rgba(255, 255, 255, 0.58)",
        "--sky-card-hover": "rgba(255, 255, 255, 0.8)",
        "--sky-border": "rgba(15, 23, 42, 0.07)",
        "--sky-border-strong": "rgba(15, 23, 42, 0.14)",
        "--sky-chip": "rgba(255, 255, 255, 0.65)",
        "--sky-input": "rgba(255, 255, 255, 0.72)",
        "--sky-header": toCssRgb(headerBase, 0.52),
        "--sky-stripe": "rgba(15, 23, 42, 0.08)",
        "--sky-accent": toCssRgb(lerpRgb(seaDeep, accentMix, 0.25), 1),
        "--sky-accent-fg": "#ffffff",
        "--sky-contact-card": "rgba(255, 255, 255, 0.66)",
        "--sky-contact-inner": "rgba(255, 255, 255, 0.48)",
        "--sky-contact-glow": toCssRgb(sunGlow, 0.28),
      }
    : {
        "--sky-fg": "#f8fafc",
        "--sky-muted": "rgba(248, 250, 252, 0.86)",
        "--sky-dim": "rgba(248, 250, 252, 0.70)",
        "--sky-card": toCssRgb(cardDarkBase, 0.58),
        "--sky-card-hover": toCssRgb(cardDarkBase, 0.76),
        "--sky-border": "rgba(255, 255, 255, 0.08)",
        "--sky-border-strong": "rgba(255, 255, 255, 0.15)",
        "--sky-chip": "rgba(255, 255, 255, 0.11)",
        "--sky-input": toCssRgb(silhouette, 0.56),
        "--sky-header": toCssRgb(headerBase, 0.84),
        "--sky-stripe": "rgba(255, 255, 255, 0.11)",
        "--sky-accent": toCssRgb(accentMix, 1),
        "--sky-accent-fg": "#0f172a",
        "--sky-contact-card": toCssRgb(cardDarkBase, 0.66),
        "--sky-contact-inner": toCssRgb(silhouette, 0.45),
        "--sky-contact-glow": toCssRgb(sunGlow, 0.24),
      };

  const birdRgba = isDayTextDark
    ? "rgba(24, 38, 60, 0.74)"
    : toCssRgb(
        lerpRgb(
          silhouette,
          { r: 0.9, g: 0.94, b: 1 },
          sunElevation < -0.2 ? 0.55 : 0.05
        ),
        0.72
      );

  const ditherDotRgb = isDayTextDark
    ? toCssRgb(seaDeep, 0.42)
    : toCssRgb(lerpRgb(sunColor, sunGlow, 0.35), 0.48);

  return {
    hourFloat,
    phase: getDayPhase(hourFloat),
    isDayTextDark,
    sunElevation,
    sunX,
    sunY,
    moonX,
    moonY,
    sunAlpha,
    moonAlpha,
    skyTop,
    skyMid,
    skyHorizon,
    sunColor,
    moonColor,
    sunGlow,
    cloudColor,
    cloudAlpha,
    seaDeep,
    seaShallow,
    silhouette,
    grassColor,
    birdRgba,
    ditherDotRgb,
    cssVars,
  };
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function smoothstepRange(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Measures how far the bottom sky footer (`[data-footer-sky]`) has entered the viewport,
 * locked 1-to-1 to DOM geometry so shader clouds & mountains always match footer content.
 */
export function measureFooterProgress(): number {
  if (typeof window === "undefined") return 0;
  const footerEl = document.querySelector("[data-footer-sky]");
  if (footerEl) {
    const rect = footerEl.getBoundingClientRect();
    const vh = Math.max(1, window.innerHeight);
    const span = Math.max(vh * 0.65, rect.height);
    return clamp01((vh - rect.top) / span);
  }
  const maxScroll = Math.max(
    1,
    document.documentElement.scrollHeight - window.innerHeight
  );
  const s = clamp01(window.scrollY / maxScroll);
  return smoothstepRange(0.84, 0.99, s);
}

export function computeFooterMetrics(footerProgress: number) {
  const footerReveal = clamp01(footerProgress);
  const footerOpacity = smoothstepRange(0.02, 0.24, footerReveal);
  const vistaReveal = smoothstepRange(0.0, 0.88, footerReveal);
  const horizonNormY = -0.34 + (0.34 - -0.34) * vistaReveal;
  const contactReveal = smoothstepRange(0.24, 0.54, footerReveal);
  return { footerReveal, footerOpacity, horizonNormY, contactReveal };
}
