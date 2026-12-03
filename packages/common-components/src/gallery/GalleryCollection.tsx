import {useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject} from "react";
import type {GalleryLayout} from "./types.js";
import {
  GALLERY_GRID_GAP,
  GALLERY_GRID_ROW_ESTIMATE,
  GALLERY_LIST_ROW_ESTIMATE,
  gridColumnsForWidth,
  windowOffsets,
  windowRange,
} from "./windowing.js";

const SMALL_LIST_THRESHOLD = 24;
const FALLBACK_VIEWPORT_HEIGHT = 720;
const FALLBACK_VIEWPORT_WIDTH = 1040;
const LIST_GAP = 8;

export interface GalleryCollectionProps<T> {
  readonly items: readonly T[];
  readonly layout: GalleryLayout;
  readonly getKey: (item: T) => string;
  readonly renderItem: (item: T, layout: GalleryLayout) => ReactNode;
  readonly className?: string | undefined;
  readonly scrollContainerRef?: RefObject<HTMLDivElement | null> | undefined;
  readonly onVisibleItemsChange?: ((items: readonly T[]) => void) | undefined;
}

export function GalleryCollection<T>({
  items,
  layout,
  getKey,
  renderItem,
  className,
  scrollContainerRef,
  onVisibleItemsChange,
}: GalleryCollectionProps<T>): React.JSX.Element {
  const hostRef = useRef<HTMLDivElement>(null);
  const [viewport, setViewport] = useState({scrollTop: 0, height: FALLBACK_VIEWPORT_HEIGHT, width: FALLBACK_VIEWPORT_WIDTH});
  const [measuredRowHeight, setMeasuredRowHeight] = useState<number | undefined>(undefined);
  const [focusedKey, setFocusedKey] = useState<string | undefined>(undefined);
  const windowed = items.length > SMALL_LIST_THRESHOLD;

  useEffect(() => {
    setMeasuredRowHeight(undefined);
  }, [layout]);

  useEffect(() => {
    const container = scrollContainerRef?.current ?? hostRef.current?.parentElement;
    if (!container) return;
    let raf: number | undefined;
    const measure = () => {
      raf = undefined;
      const width = hostRef.current?.clientWidth || container.clientWidth || FALLBACK_VIEWPORT_WIDTH;
      const height = container.clientHeight || FALLBACK_VIEWPORT_HEIGHT;
      const scrollTop = container.scrollTop;
      setViewport(current => (
        current.scrollTop === scrollTop && current.height === height && current.width === width
          ? current
          : {scrollTop, height, width}
      ));
    };
    const schedule = () => {
      if (raf !== undefined) return;
      if (typeof requestAnimationFrame === "function") raf = requestAnimationFrame(measure);
      else measure();
    };
    measure();
    container.addEventListener("scroll", schedule, {passive: true});
    const resize = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(schedule);
    resize?.observe(container);
    if (hostRef.current) resize?.observe(hostRef.current);
    return () => {
      if (raf !== undefined && typeof cancelAnimationFrame === "function") cancelAnimationFrame(raf);
      container.removeEventListener("scroll", schedule);
      resize?.disconnect();
    };
  }, [scrollContainerRef, windowed]);

  const columns = layout === "list" ? 1 : gridColumnsForWidth(viewport.width);
  const gap = layout === "list" ? LIST_GAP : GALLERY_GRID_GAP;
  const rowHeight = measuredRowHeight ?? (layout === "list" ? GALLERY_LIST_ROW_ESTIMATE : GALLERY_GRID_ROW_ESTIMATE);
  const rowCount = Math.ceil(items.length / columns);

  const {firstItem, endItem, topSpacer, bottomSpacer} = useMemo(() => {
    if (!windowed) return {firstItem: 0, endItem: items.length, topSpacer: 0, bottomSpacer: 0};
    const offsets = windowOffsets(rowCount, rowHeight);
    const range = windowRange(offsets, viewport.scrollTop, viewport.height);
    let firstRow = range.first;
    let endRow = range.end;
    if (focusedKey !== undefined) {
      const focusedIndex = items.findIndex(item => getKey(item) === focusedKey);
      if (focusedIndex >= 0) {
        const focusedRow = Math.floor(focusedIndex / columns);
        if (focusedRow < firstRow) firstRow = focusedRow;
        if (focusedRow >= endRow) endRow = focusedRow + 1;
      }
    }
    const totalHeight = offsets[rowCount] ?? 0;
    const top = offsets[firstRow] ?? 0;
    const bottom = Math.max(0, totalHeight - (offsets[endRow] ?? totalHeight));
    return {
      firstItem: firstRow * columns,
      endItem: Math.min(items.length, endRow * columns),
      topSpacer: top,
      bottomSpacer: bottom,
    };
  }, [windowed, items, rowCount, rowHeight, viewport.scrollTop, viewport.height, focusedKey, columns, getKey]);

  const visibleItems = useMemo(
    () => (firstItem === 0 && endItem === items.length ? items : items.slice(firstItem, endItem)),
    [items, firstItem, endItem],
  );

  // Measure actual item height once mounted so spacers track real card height.
  useLayoutEffect(() => {
    if (!windowed || !hostRef.current) return;
    const firstCard = hostRef.current.querySelector<HTMLElement>(".workbench-gallery__item");
    const height = firstCard?.offsetHeight ?? 0;
    if (height > 0) {
      const next = height + gap;
      setMeasuredRowHeight(current => (current === next ? current : next));
    }
  }, [windowed, gap, visibleItems.length, layout]);

  const lastReportedKeys = useRef<string>("");
  const visibleCallbackRef = useRef(onVisibleItemsChange);
  visibleCallbackRef.current = onVisibleItemsChange;
  useEffect(() => {
    if (!visibleCallbackRef.current) return;
    const signature = visibleItems.map(getKey).join("\0");
    if (signature === lastReportedKeys.current) return;
    lastReportedKeys.current = signature;
    visibleCallbackRef.current(visibleItems);
  }, [visibleItems, getKey]);

  const baseClassName = layout === "list" ? "workbench-gallery__list" : "workbench-gallery__grid";
  const grid = <div className={[baseClassName, className].filter(Boolean).join(" ")}>
    {visibleItems.map(item => {
      const key = getKey(item);
      return <div
        key={key}
        className="workbench-gallery__item"
        onFocusCapture={() => setFocusedKey(key)}
        onBlurCapture={event => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setFocusedKey(current => (current === key ? undefined : current));
          }
        }}
      >
        {renderItem(item, layout)}
      </div>;
    })}
  </div>;

  if (!windowed) return <div ref={hostRef} className="workbench-gallery__window">{grid}</div>;
  return <div ref={hostRef} className="workbench-gallery__window">
    {topSpacer > 0 ? <div className="workbench-gallery__spacer" style={{height: `${topSpacer}px`}} aria-hidden="true" /> : null}
    {grid}
    {bottomSpacer > 0 ? <div className="workbench-gallery__spacer" style={{height: `${bottomSpacer}px`}} aria-hidden="true" /> : null}
  </div>;
}
