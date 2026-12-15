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

/** The three flat colours of the pixel sky, from behind the text outwards. */
export interface SkyTones {
  text: RGB;
  middle: RGB;
  outer: RGB;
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
  tones: SkyTones;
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

export function toCssRgb(c: RGB, alpha = 1): string {
  const r = Math.round(Math.max(0, Math.min(1, c.r)) * 255);
  const g = Math.round(Math.max(0, Math.min(1, c.g)) * 255);
  const b = Math.round(Math.max(0, Math.min(1, c.b)) * 255);
  return alpha >= 1 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const KEYFRAMES: Keyframe[] = [
  {
    hour: 0.0,
    skyTop: hex("#11192e"),
    skyMid: hex("#1c2b4a"),
    skyHorizon: hex("#2f456e"),
    sunColor: hex("#dce7fa"),
    sunGlow: hex("#6383bd"),
    cloudColor: hex("#5c739e"),
    cloudAlpha: 0.34,
    seaDeep: hex("#0c1629"),
    seaShallow: hex("#203859"),
    silhouette: hex("#131e36"),
    grassColor: hex("#1f3d37"),
  },
  {
    hour: 5.0,
    skyTop: hex("#1c2645"),
    skyMid: hex("#4d476c"),
    skyHorizon: hex("#bc7f70"),
    sunColor: hex("#f5b68a"),
    sunGlow: hex("#db8567"),
    cloudColor: hex("#d19f8e"),
    cloudAlpha: 0.32,
    seaDeep: hex("#151e36"),
    seaShallow: hex("#4e425e"),
    silhouette: hex("#20243a"),
    grassColor: hex("#3b5941"),
  },
  {
    hour: 6.4,
    skyTop: hex("#4b78ab"),
    skyMid: hex("#b59ca0"),
    skyHorizon: hex("#f5cea2"),
    sunColor: hex("#fcf0c8"),
    sunGlow: hex("#f2af72"),
    cloudColor: hex("#fae4c5"),
    cloudAlpha: 0.42,
    seaDeep: hex("#234b6b"),
    seaShallow: hex("#768f9e"),
    silhouette: hex("#213745"),
    grassColor: hex("#57824d"),
  },
  {
    hour: 9.0,
    skyTop: hex("#588ec4"),
    skyMid: hex("#8dc0e8"),
    skyHorizon: hex("#cde4f5"),
    sunColor: hex("#ffeab3"),
    sunGlow: hex("#fad793"),
    cloudColor: hex("#ffffff"),
    cloudAlpha: 0.66,
    seaDeep: hex("#225a80"),
    seaShallow: hex("#5b9dbd"),
    silhouette: hex("#254854"),
    grassColor: hex("#649952"),
  },
  {
    hour: 12.5,
    skyTop: hex("#538bc2"),
    skyMid: hex("#89bee8"),
    skyHorizon: hex("#cce3f5"),
    sunColor: hex("#ffedb8"),
    sunGlow: hex("#fadc9b"),
    cloudColor: hex("#ffffff"),
    cloudAlpha: 0.64,
    seaDeep: hex("#1e567d"),
    seaShallow: hex("#559bbf"),
    silhouette: hex("#244856"),
    grassColor: hex("#689e56"),
  },
  {
    hour: 16.5,
    skyTop: hex("#5886ba"),
    skyMid: hex("#99b9d9"),
    skyHorizon: hex("#e8d1b0"),
    sunColor: hex("#fce2a4"),
    sunGlow: hex("#f5c282"),
    cloudColor: hex("#fcf2e1"),
    cloudAlpha: 0.60,
    seaDeep: hex("#225175"),
    seaShallow: hex("#6793a8"),
    silhouette: hex("#284352"),
    grassColor: hex("#608c4e"),
  },
  {
    hour: 18.2,
    skyTop: hex("#445882"),
    skyMid: hex("#bf7e60"),
    skyHorizon: hex("#eeb59e"),
    sunColor: hex("#fce8a6"),
    sunGlow: hex("#f09454"),
    cloudColor: hex("#f7cfa2"),
    cloudAlpha: 0.50,
    seaDeep: hex("#293757"),
    seaShallow: hex("#8f6054"),
    silhouette: hex("#2a2c40"),
    grassColor: hex("#4d6942"),
  },
  {
    hour: 19.4,
    skyTop: hex("#232d4f"),
    skyMid: hex("#5b496b"),
    skyHorizon: hex("#94689a"),
    sunColor: hex("#f5996e"),
    sunGlow: hex("#cf6855"),
    cloudColor: hex("#b37871"),
    cloudAlpha: 0.32,
    seaDeep: hex("#161f38"),
    seaShallow: hex("#4f3b52"),
    silhouette: hex("#1c2236"),
    grassColor: hex("#33523d"),
  },
  {
    hour: 21.0,
    skyTop: hex("#131c33"),
    skyMid: hex("#1d2d4e"),
    skyHorizon: hex("#2f456e"),
    sunColor: hex("#dce7fa"),
    sunGlow: hex("#6383bd"),
    cloudColor: hex("#5c739e"),
    cloudAlpha: 0.34,
    seaDeep: hex("#0c1629"),
    seaShallow: hex("#203859"),
    silhouette: hex("#131e36"),
    grassColor: hex("#1f3d37"),
  },
  {
    hour: 24.0,
    skyTop: hex("#11192e"),
    skyMid: hex("#1c2b4a"),
    skyHorizon: hex("#2f456e"),
    sunColor: hex("#dce7fa"),
    sunGlow: hex("#6383bd"),
    cloudColor: hex("#5c739e"),
    cloudAlpha: 0.34,
    seaDeep: hex("#0c1629"),
    seaShallow: hex("#203859"),
    silhouette: hex("#131e36"),
    grassColor: hex("#1f3d37"),
  },
];

interface ToneKeyframe extends SkyTones {
  hour: number;
}

const tone = (hour: number, text: string, middle: string, outer: string): ToneKeyframe => ({
  hour,
  text: hex(text),
  middle: hex(middle),
  outer: hex(outer),
});

// Picked as sets of three neighbouring colours. By day the text sits on a bright cloud with
// blue sky around it. After dark it is the other way round: the text sits on clear dark sky
// and the lighter tones are the clouds around it.
const DAY_TONES: ToneKeyframe[] = [
  tone(5.4, "#fff0e6", "#f7cbc4", "#a5b3e4"),
  tone(6.3, "#fff6ee", "#f3d2d8", "#94b4ec"),
  tone(7.2, "#fffaf4", "#bcd8f8", "#7db2ee"),
  tone(9.0, "#ffffff", "#93ccfb", "#4a9ff0"),
  tone(15.5, "#ffffff", "#93ccfb", "#4a9ff0"),
  tone(17.3, "#fff7ec", "#b4d0f3", "#739fdf"),
  tone(18.1, "#ffeedf", "#f8c4b2", "#9ba8de"),
  tone(19.0, "#ffe6d8", "#eeaaad", "#858bc8"),
];
// Night is a deep twilight blue with clear steps between the shades, so the sky still glows
// against the black page and the clouds stay readable. White text on the darkest one is 15:1.
const NIGHT_TONES: ToneKeyframe[] = [
  tone(0.0, "#0f2253", "#19356f", "#244a8e"),
  tone(4.2, "#0f2253", "#19356f", "#244a8e"),
  tone(5.6, "#2c3265", "#474680", "#6f6299"),
  tone(18.6, "#33346b", "#524a86", "#80659c"),
  tone(19.4, "#2a2d5f", "#423f7a", "#675690"),
  tone(20.8, "#0f2253", "#19356f", "#244a8e"),
  tone(24.0, "#0f2253", "#19356f", "#244a8e"),
];

function tonesAt(list: ToneKeyframe[], hour: number): SkyTones {
  const next = list.findIndex((k) => k.hour >= hour);
  if (next === 0) return list[0];
  if (next < 0) return list[list.length - 1];
  const a = list[next - 1];
  const b = list[next];
  const t = (hour - a.hour) / (b.hour - a.hour);
  return {
    text: lerpRgb(a.text, b.text, t),
    middle: lerpRgb(a.middle, b.middle, t),
    outer: lerpRgb(a.outer, b.outer, t),
  };
}

export function getDayPhase(hour: number): DayPhase {
  if (hour >= 5 && hour < 7) return "Dawn";
  if (hour >= 7 && hour < 11) return "Morning";
  if (hour >= 11 && hour < 15.5) return "Midday";
  if (hour >= 15.5 && hour < 17.4) return "Afternoon";
  if (hour >= 17.4 && hour < 19.0) return "Golden Hour";
  if (hour >= 19.0 && hour < 20.5) return "Dusk";
  return "Night";
}

/** True when the sky at this hour is dark enough for light text. */
export function isDarkHour(hour: number): boolean {
  return !computeSkyAtmosphere(hour).isDayTextDark;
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
  const headerRaw = lerpRgb(skyTop, skyMid, 0.65);
  const headerBase = isDayTextDark
    ? lerpRgb(headerRaw, { r: 0.96, g: 0.98, b: 1 }, 0.46)
    : lerpRgb(headerRaw, { r: 0.14, g: 0.19, b: 0.31 }, 0.34);
  const cardDarkBase = lerpRgb(seaDeep, silhouette, 0.45);

  const cssVars: Record<string, string> = isDayTextDark
    ? {
        "--sky-fg": "#090d16",
        "--sky-fg-inverse": "#ffffff",
        "--sky-muted": "rgba(9, 13, 22, 0.88)",
        "--sky-dim": "rgba(9, 13, 22, 0.74)",
        "--sky-card": "rgba(255, 255, 255, 0.58)",
        "--sky-card-hover": "rgba(255, 255, 255, 0.8)",
        "--sky-border": "rgba(15, 23, 42, 0.07)",
        "--sky-border-strong": "rgba(15, 23, 42, 0.14)",
        "--sky-chip": "rgba(255, 255, 255, 0.65)",
        "--sky-input": "rgba(255, 255, 255, 0.72)",
        "--sky-header": toCssRgb(headerBase, 0.62),
        "--sky-stripe": "rgba(15, 23, 42, 0.08)",
        "--sky-accent": toCssRgb(lerpRgb(seaDeep, accentMix, 0.25), 1),
        "--sky-accent-fg": "#ffffff",
        "--sky-contact-card": "rgba(255, 255, 255, 0.66)",
        "--sky-contact-inner": "rgba(255, 255, 255, 0.48)",
        "--sky-contact-glow": toCssRgb(sunGlow, 0.28),
      }
    : {
        "--sky-fg": "#f8fafc",
        "--sky-fg-inverse": "#0d1526",
        "--sky-muted": "rgba(248, 250, 252, 0.86)",
        "--sky-dim": "rgba(248, 250, 252, 0.70)",
        "--sky-card": toCssRgb(cardDarkBase, 0.58),
        "--sky-card-hover": toCssRgb(cardDarkBase, 0.76),
        "--sky-border": "rgba(255, 255, 255, 0.08)",
        "--sky-border-strong": "rgba(255, 255, 255, 0.15)",
        "--sky-chip": "rgba(255, 255, 255, 0.11)",
        "--sky-input": toCssRgb(silhouette, 0.56),
        "--sky-header": toCssRgb(headerBase, 0.72),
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
    tones: tonesAt(isDayTextDark ? DAY_TONES : NIGHT_TONES, hourFloat),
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

let phoneQuery: MediaQueryList | null = null;

function isPhoneLayout(): boolean {
  if (typeof window === "undefined") return false;
  phoneQuery ??= window.matchMedia("(max-width: 639px)");
  return phoneQuery.matches;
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
    // On phones the scene only finishes rising at the very end of the page
    const span = isPhoneLayout()
      ? document.documentElement.scrollHeight - window.scrollY - rect.top
      : Math.max(vh * 0.65, rect.height);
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
  // On phones the scene scrolls along with the page. The words span the full width there, so
  // a scene rising at its own pace would drag the trees across them.
  const horizonNormY = isPhoneLayout()
    ? 0.28 - 0.8 * (1 - footerReveal)
    : -0.34 + (0.28 - -0.34) * smoothstepRange(0.0, 0.88, footerReveal);
  const contactReveal = smoothstepRange(0.24, 0.54, footerReveal);
  return { footerReveal, footerOpacity, horizonNormY, contactReveal };
}
