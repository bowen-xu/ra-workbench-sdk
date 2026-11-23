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
export function startMarqueeSelection(editor: HTMLElement, initial: PointerEvent, callbacks: MarqueeCallbacks): () => void {
  const document = editor.ownerDocument, window = document.defaultView!;
  const pane = callbacks.scrollContainer ?? editor;
  const initialScroll = pane.scrollTop;
  let scrollTop = initialScroll, pointer: MarqueePoint = initial, active = false, finished = false;
  let box: HTMLElement | undefined, frame: number | undefined, dirty = false;
  let previousIds: readonly string[] | undefined, previousResult: readonly string[] | undefined;
  function update(bounds: DOMRect): void {
    const start = {clientX: initial.clientX, clientY: initial.clientY - (pane.scrollTop - initialScroll)};
    dirty = false;
    const ids = callbacks.getIds(start, pointer);
    if (ids !== previousResult && (previousIds === undefined || ids.length !== previousIds.length || ids.some((id, index) => id !== previousIds![index]))) {
      previousIds = [...ids]; callbacks.onSelect(ids);
    }
    previousResult = ids;
    if (!box) return;
    const left = Math.max(bounds.left, Math.min(start.clientX, pointer.clientX));
    const right = Math.min(bounds.right, Math.max(start.clientX, pointer.clientX));
    const top = Math.max(bounds.top, Math.min(start.clientY, pointer.clientY));
    const bottom = Math.min(bounds.bottom, Math.max(start.clientY, pointer.clientY));
    Object.assign(box.style, {left: `${left}px`, top: `${top}px`, width: `${Math.max(0, right - left)}px`, height: `${Math.max(0, bottom - top)}px`});
  }
  function trackScroll(): void {
    frame = undefined; if (finished) return;
    const bounds = pane.getBoundingClientRect(), beforeScroll = pane.scrollTop;
    if (callbacks.autoScroll) {
      const delta = callbacks.scrollVelocity?.(pointer, bounds) ?? (pointer.clientY < bounds.top + 32 ? -12 : pointer.clientY > bounds.bottom - 32 ? 12 : 0);
      if (delta) pane.scrollTop += delta;
    }
    if (scrollTop !== pane.scrollTop) {scrollTop = pane.scrollTop; dirty = true;}
    if (dirty) update(bounds);
    if (pane.scrollTop !== beforeScroll) schedule();
  }
  function schedule(): void {if (active && !finished && frame === undefined) frame = window.requestAnimationFrame(trackScroll);}
  function onScroll(): void {if (pane.scrollTop !== scrollTop) {dirty = true; schedule();}}
  function onResize(): void {dirty = true; schedule();}
  function finish(cancelled: boolean): void {
    if (finished) return; finished = true;
    window.removeEventListener("pointermove", move, true); window.removeEventListener("pointerup", up, true); window.removeEventListener("pointercancel", cancel, true);
    window.removeEventListener("keydown", keyDown, true); window.removeEventListener("blur", abort); pane.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onResize);
    editor.removeEventListener("lostpointercapture", abort); if (frame !== undefined) window.cancelAnimationFrame(frame); box?.remove();
    if (editor.hasPointerCapture?.(initial.pointerId)) editor.releasePointerCapture?.(initial.pointerId); callbacks.onFinish(cancelled, active);
  }
  function activate(capture: boolean): void {
    if (active || Math.hypot(pointer.clientX - initial.clientX, pointer.clientY - initial.clientY) < 6) return;
    active = true; callbacks.onActivate(); document.getSelection()?.removeAllRanges();
    if (capture && initial.buttons & 1) editor.setPointerCapture?.(initial.pointerId);
    box = document.createElement("div"); box.className = callbacks.className ?? "row-selection-marquee"; box.setAttribute("aria-hidden", "true"); document.body.append(box);
  }
  function move(event: PointerEvent): void {
    if (event.pointerId !== initial.pointerId) return;
    const moved = event.clientX !== pointer.clientX || event.clientY !== pointer.clientY; pointer = event; activate(true);
    if (!active || finished) return; event.preventDefault(); if (moved) {dirty = true; schedule();}
  }
  function up(event: PointerEvent): void {if (event.pointerId !== initial.pointerId) return; pointer = event; try {activate(false); if (active && !finished) {event.preventDefault(); update(pane.getBoundingClientRect());}} finally {finish(false);}}
  function abort(): void {finish(true);}
  function cancel(event: PointerEvent): void {if (event.pointerId === initial.pointerId) abort();}
  function keyDown(event: KeyboardEvent): void {if (event.key !== "Escape") return; event.preventDefault(); event.stopPropagation(); abort();}
  window.addEventListener("pointermove", move, true); window.addEventListener("pointerup", up, true); window.addEventListener("pointercancel", cancel, true); window.addEventListener("keydown", keyDown, true);
  window.addEventListener("blur", abort); pane.addEventListener("scroll", onScroll, {passive: true}); window.addEventListener("resize", onResize); editor.addEventListener("lostpointercapture", abort);
  return abort;
}
export function createMarqueeHitTest(_root: HTMLElement, pane: HTMLElement, selector: string, getId: (row: HTMLElement) => string | undefined): MarqueeHitTest {
  const root = _root, window = root.ownerDocument.defaultView!; let rows: readonly {id: string; left: number; right: number; top: number; bottom: number}[] | undefined; const observed = new Set<Element>(); let disposed = false;
  const invalidate = () => {rows = undefined;};
  const resize = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(invalidate);
  const mutations = new MutationObserver(invalidate); mutations.observe(root, {subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["style", "class", "data-id", "data-selection-id", "data-content-type"]});
  const scroll = (event: Event) => {if (event.target !== pane) invalidate();}; window.addEventListener("scroll", scroll, true); window.addEventListener("resize", invalidate);
  function measure() {
    const elements = Array.from(root.querySelectorAll<HTMLElement>(selector)), targets = new Set<Element>([root, pane, ...elements]);
    for (const target of observed) if (!targets.has(target)) {resize?.unobserve(target); observed.delete(target);} for (const target of targets) if (!observed.has(target)) {resize?.observe(target); observed.add(target);}
    const scrollLeft = pane.scrollLeft, scrollTop = pane.scrollTop;
    return elements.flatMap(row => {const id = getId(row), bounds = row.getBoundingClientRect(); return id !== undefined && bounds.width > 0 && bounds.height > 0 ? [{id, left: bounds.left + scrollLeft, right: bounds.right + scrollLeft, top: bounds.top + scrollTop, bottom: bounds.bottom + scrollTop}] : [];});
  }
  return {getIds(start, end) {if (disposed) return []; if (mutations.takeRecords().length) invalidate(); rows ??= measure(); const left = Math.min(start.clientX, end.clientX) + pane.scrollLeft, right = Math.max(start.clientX, end.clientX) + pane.scrollLeft, top = Math.min(start.clientY, end.clientY) + pane.scrollTop, bottom = Math.max(start.clientY, end.clientY) + pane.scrollTop; return rows.filter(row => row.left < right && row.right > left && row.top < bottom && row.bottom > top).map(row => row.id);}, dispose() {disposed = true; rows = undefined; observed.clear(); resize?.disconnect(); mutations.disconnect(); window.removeEventListener("scroll", scroll, true); window.removeEventListener("resize", invalidate);}};
}
export function listWindowOffsets(ids: readonly string[], sizes: ReadonlyMap<string, number>, estimate: number): number[] {const offsets = [0]; for (const id of ids) offsets.push(offsets[offsets.length - 1]! + (sizes.get(id) ?? estimate)); return offsets;}
export function listWindowBoundary(offsets: readonly number[], y: number, after: boolean): number {let low = 0, high = offsets.length - 1; while (low < high) {const middle = Math.floor((low + high) / 2); if (offsets[middle]! < y || (after && offsets[middle] === y)) low = middle + 1; else high = middle;} return low;}
export function listWindowRange(offsets: readonly number[], top: number, height: number): {first: number; end: number} {const count = offsets.length - 1, firstVisible = Math.max(0, listWindowBoundary(offsets, top, true) - 1), endVisible = Math.min(count, listWindowBoundary(offsets, top + height, false)), buffer = Math.ceil(Math.max(1, endVisible - firstVisible) / 2); return {first: Math.max(0, firstVisible - buffer), end: Math.min(count, Math.max(firstVisible + 1, endVisible) + buffer)};}
