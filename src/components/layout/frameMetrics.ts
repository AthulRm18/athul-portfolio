/** Must match `--frame-gutter` in globals.css. */
const FRAME_MAX_WIDTH = 1440;

/** Position and width of the framed column (the space between the two rails), in CSS px. */
export function getFrameRect(): { left: number; width: number } {
  const viewport = document.documentElement.clientWidth;
  let gutter = 8;
  if (window.matchMedia("(min-width: 1024px)").matches) {
    gutter = Math.max(viewport * 0.1, (viewport - FRAME_MAX_WIDTH) / 2);
  } else if (window.matchMedia("(min-width: 640px)").matches) {
    gutter = 24;
  }
  const left = Math.floor(gutter);
  return { left, width: viewport - left * 2 };
}
