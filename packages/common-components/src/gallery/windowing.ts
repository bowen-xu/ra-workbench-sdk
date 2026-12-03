/** Row-level viewport windowing primitives matching @research-assistant/workbench-sdk/layout. */

export const GALLERY_GRID_MIN_CARD_WIDTH = 300;
export const GALLERY_GRID_GAP = 24;
export const GALLERY_GRID_SINGLE_COL_BREAKPOINT = 530;
export const GALLERY_GRID_ROW_ESTIMATE = 284;
export const GALLERY_LIST_ROW_ESTIMATE = 72;

export function gridColumnsForWidth(width: number): number {
  if (width <= GALLERY_GRID_SINGLE_COL_BREAKPOINT) return 1;
  return Math.max(1, Math.floor((width + GALLERY_GRID_GAP) / (GALLERY_GRID_MIN_CARD_WIDTH + GALLERY_GRID_GAP)));
}

export function windowOffsets(rowCount: number, rowHeight: number): number[] {
  const offsets = new Array<number>(rowCount + 1);
  for (let i = 0; i <= rowCount; i += 1) offsets[i] = i * rowHeight;
  return offsets;
}

export function windowBoundary(offsets: readonly number[], y: number, after: boolean): number {
  let low = 0;
  let high = offsets.length - 1;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (offsets[middle]! < y || (after && offsets[middle] === y)) low = middle + 1;
    else high = middle;
  }
  return low;
}

export function windowRange(offsets: readonly number[], top: number, height: number): {readonly first: number; readonly end: number} {
  const count = offsets.length - 1;
  if (count <= 0) return {first: 0, end: 0};
  const firstVisible = Math.max(0, windowBoundary(offsets, top, true) - 1);
  const endVisible = Math.min(count, windowBoundary(offsets, top + height, false));
  const buffer = Math.ceil(Math.max(1, endVisible - firstVisible) / 2);
  return {
    first: Math.max(0, firstVisible - buffer),
    end: Math.min(count, Math.max(firstVisible + 1, endVisible) + buffer),
  };
}
