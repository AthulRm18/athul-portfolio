import { recentProjects } from "@/lib/data/projects";

export interface CardTheme {
  topRgb: [number, number, number];
  bottomRgb: [number, number, number];
  glowRgb: [number, number, number];
}

/**
 * Each card is a different time of day, taken from the sky's own colours, so scrolling
 * the carousel walks from dawn to dusk. Cards take them in order, by their place in the list.
 */
export const DAY_THEMES: CardTheme[] = [
  // Dawn
  { topRgb: [255, 241, 232], bottomRgb: [249, 214, 206], glowRgb: [247, 182, 170] },
  // Midday
  { topRgb: [234, 245, 254], bottomRgb: [201, 228, 252], glowRgb: [147, 204, 251] },
  // Golden hour
  { topRgb: [255, 247, 230], bottomRgb: [252, 229, 176], glowRgb: [245, 194, 130] },
  // Dusk
  { topRgb: [238, 236, 251], bottomRgb: [212, 212, 242], glowRgb: [165, 172, 226] },
];

/** The same four times of day, after dark */
export const NIGHT_THEMES: CardTheme[] = [
  { topRgb: [50, 28, 38], bottomRgb: [86, 44, 56], glowRgb: [164, 86, 98] },
  { topRgb: [16, 32, 60], bottomRgb: [24, 52, 96], glowRgb: [58, 106, 178] },
  { topRgb: [48, 34, 18], bottomRgb: [86, 58, 22], glowRgb: [172, 116, 40] },
  { topRgb: [34, 30, 62], bottomRgb: [54, 42, 92], glowRgb: [104, 78, 160] },
];

/** A project keeps its card's time of day on its own page too */
export function themeFor(slug: string, dark: boolean): CardTheme {
  const themes = dark ? NIGHT_THEMES : DAY_THEMES;
  const place = recentProjects.findIndex((p) => p.slug === slug);
  return themes[Math.max(0, place) % themes.length];
}
