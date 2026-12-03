/** Base screen spacing (px) at 100% zoom for the shared canvas dot grid. */
export const CANVAS_GRID_BASE = 24;

/** Grid spacing on screen: follows zoom while staying readable between 18px and 36px. */
export function gridStep(scale: number): number {
  const safe = Number.isFinite(scale) && scale > 0 ? scale : 1;
  let step = CANVAS_GRID_BASE * safe;
  while (step < 18) step *= 2;
  while (step >= 36) step /= 2;
  return step;
}

/** Synchronizes a canvas host's dot-grid background with the current view transform. */
export function applyCanvasGrid(
  host: HTMLElement,
  originX: number,
  originY: number,
  scale: number,
  enabled = true,
): void {
  if (!enabled) {
    host.style.backgroundImage = "none";
    return;
  }
  host.style.backgroundImage = "";
  const step = gridStep(scale);
  host.style.backgroundPosition = `${originX - step / 2}px ${originY - step / 2}px`;
  host.style.backgroundSize = `${step}px ${step}px`;
}
