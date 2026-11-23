/** Geometry stays independent of the Core PDF.js renderer and worker. */
export interface PdfSelectionPopoverRect {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}
export interface PdfSelectionPopoverPosition {
  readonly left: number;
  readonly top: number;
  readonly placement: "above" | "below" | "center";
}
export function positionPdfSelectionPopover({anchor, boundary, popup, gap = 8, padding = 10, centerOnAnchor = false, anchorControlCenter}: {
  readonly anchor: PdfSelectionPopoverRect;
  readonly boundary: PdfSelectionPopoverRect;
  readonly popup: {readonly width: number; readonly height: number};
  readonly gap?: number;
  readonly padding?: number;
  readonly centerOnAnchor?: boolean;
  readonly anchorControlCenter?: number;
}): PdfSelectionPopoverPosition {
  const clamp = (value: number, minimum: number, maximum: number): number => Math.min(Math.max(value, minimum), Math.max(minimum, maximum));
  const minimumLeft = boundary.left + padding, maximumLeft = boundary.right - padding - popup.width;
  const minimumTop = boundary.top + padding, maximumTop = boundary.bottom - padding - popup.height;
  if (centerOnAnchor) return {left: clamp(anchor.left - (anchorControlCenter ?? popup.width / 2), minimumLeft, maximumLeft), top: clamp(anchor.top - popup.height / 2, minimumTop, maximumTop), placement: "center"};
  const below = anchor.bottom + gap + popup.height <= boundary.bottom - padding;
  const placement = below ? "below" : "above";
  const idealTop = below ? anchor.bottom + gap : anchor.top - gap - popup.height;
  const center = anchor.left + (anchor.right - anchor.left) / 2;
  return {left: clamp(center - popup.width / 2, minimumLeft, maximumLeft), top: clamp(idealTop, minimumTop, maximumTop), placement};
}

export function clampPdfPageIndex(pageIndex: number, pageCount: number): number {
  if (!Number.isFinite(pageIndex) || pageCount <= 0) return 0;
  return Math.max(0, Math.min(pageCount - 1, Math.trunc(pageIndex)));
}
export function parsePdfPageInput(input: string, pageCount: number, pageLabels: readonly string[] = []): number | undefined {
  const value = input.trim(); if (!value || pageCount <= 0) return undefined;
  const label = pageLabels.findIndex(item => item.toLocaleLowerCase() === value.toLocaleLowerCase());
  if (label >= 0) return clampPdfPageIndex(label, pageCount);
  const number = Number(value);
  return Number.isInteger(number) && number >= 1 && number <= pageCount ? number - 1 : undefined;
}
