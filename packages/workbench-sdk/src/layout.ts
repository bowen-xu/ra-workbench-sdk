import {useLayoutEffect, useRef} from "react";

/** Existing Core-owned selection/layout capabilities used by note management.
 * Gesture disposers release their own observers/listeners, never document owners. */
export interface RowSelectionInput {
  readonly anchorId: string | undefined;
  readonly clickedId: string;
  readonly currentIds: ReadonlySet<string>;
  readonly currentPrimaryId: string | undefined;
  readonly extendRange: boolean;
  readonly toggle: boolean;
  readonly visibleIds: readonly string[];
}
export interface RowSelectionResult {
  readonly anchorId: string;
  readonly primaryId: string | undefined;
  readonly selectedIds: ReadonlySet<string>;
}
export interface MarqueePoint { readonly clientX: number; readonly clientY: number }
export interface MarqueeCallbacks {
  readonly scrollContainer?: HTMLElement;
  readonly className?: string;
  readonly autoScroll?: boolean;
  readonly scrollVelocity?: (pointer: MarqueePoint, bounds: DOMRect) => number;
  readonly getIds: (start: MarqueePoint, end: MarqueePoint) => readonly string[];
  readonly onActivate: () => void;
  readonly onSelect: (ids: readonly string[]) => void;
  readonly onFinish: (cancelled: boolean, activated: boolean) => void;
}
export interface MarqueeHitTest {
  readonly getIds: (start: MarqueePoint, end: MarqueePoint) => readonly string[];
  readonly dispose: () => void;
}

export function retainRowSelectionIds(currentIds: ReadonlySet<string>, visibleIds: readonly string[]): ReadonlySet<string> {const visible = new Set(visibleIds); return new Set([...currentIds].filter(id => visible.has(id)));}
export function updateRowSelection(input: RowSelectionInput): RowSelectionResult {
  const current = new Set(input.currentIds);
  if (input.extendRange && input.anchorId !== undefined) {
    const a = input.visibleIds.indexOf(input.anchorId), b = input.visibleIds.indexOf(input.clickedId);
    if (a >= 0 && b >= 0) {const selected = input.toggle ? current : new Set<string>(); for (const id of input.visibleIds.slice(Math.min(a, b), Math.max(a, b) + 1)) selected.add(id); return {anchorId: input.anchorId, primaryId: input.clickedId, selectedIds: selected};}
  }
  if (input.toggle) {if (current.has(input.clickedId)) current.delete(input.clickedId); else current.add(input.clickedId); return {anchorId: input.clickedId, primaryId: current.has(input.clickedId) ? input.clickedId : input.currentPrimaryId === input.clickedId ? current.values().next().value : input.currentPrimaryId, selectedIds: current};}
  return {anchorId: input.clickedId, primaryId: input.clickedId, selectedIds: new Set([input.clickedId])};
}
export function visibleLayoutRect(element: HTMLElement | null): DOMRect | undefined {if (!element) return undefined; const bounds = element.getBoundingClientRect(); return bounds.width > 0 && bounds.height > 0 ? bounds : undefined;}
export function useVisibleLayoutMeasurement<T extends HTMLElement>(target: () => T | null, measure: (element: T, bounds: DOMRect) => void): void {
  const current = useRef({target, measure}); const run = useRef(() => {const element = current.current.target(), bounds = visibleLayoutRect(element); if (element && bounds) current.current.measure(element, bounds);}).current;
  useLayoutEffect(() => {current.current = {target, measure}; run();});
  useLayoutEffect(() => {window.addEventListener("resize", run); return () => window.removeEventListener("resize", run);}, [run]);
}
export declare function startMarqueeSelection(editor: HTMLElement, initial: PointerEvent, callbacks: MarqueeCallbacks): () => void;
export declare function createMarqueeHitTest(root: HTMLElement, pane: HTMLElement, selector: string, getId: (row: HTMLElement) => string | undefined): MarqueeHitTest;
export function listWindowOffsets(ids: readonly string[], sizes: ReadonlyMap<string, number>, estimate: number): number[] {const offsets = [0]; for (const id of ids) offsets.push(offsets[offsets.length - 1]! + (sizes.get(id) ?? estimate)); return offsets;}
export function listWindowBoundary(offsets: readonly number[], y: number, after: boolean): number {let low = 0, high = offsets.length - 1; while (low < high) {const middle = Math.floor((low + high) / 2); if (offsets[middle]! < y || (after && offsets[middle] === y)) low = middle + 1; else high = middle;} return low;}
export function listWindowRange(offsets: readonly number[], top: number, height: number): {first: number; end: number} {const count = offsets.length - 1, firstVisible = Math.max(0, listWindowBoundary(offsets, top, true) - 1), endVisible = Math.min(count, listWindowBoundary(offsets, top + height, false)), buffer = Math.ceil(Math.max(1, endVisible - firstVisible) / 2); return {first: Math.max(0, firstVisible - buffer), end: Math.min(count, Math.max(firstVisible + 1, endVisible) + buffer)};}
