import {useEffect, useRef, type ReactNode} from "react";
import {GalleryCollection} from "./GalleryCollection.js";
import {GalleryEmptyState, GalleryErrorState, GalleryNoResults} from "./GalleryStates.js";
import {GalleryToolbar, type GalleryToolbarProps} from "./GalleryToolbar.js";
import type {GalleryViewState} from "./types.js";

export interface GalleryShellProps<T, F extends string, S extends string>
  extends Omit<GalleryToolbarProps<F, S>, "view" | "active" | "query" | "onViewChange" | "onQueryChange"> {
  readonly title: string;
  readonly className?: string | undefined;
  readonly collectionClassName?: string | undefined;
  readonly active?: boolean;
  readonly view: GalleryViewState<F, S>;
  readonly query: string;
  readonly onViewChange: GalleryToolbarProps<F, S>["onViewChange"];
  readonly onQueryChange: (query: string) => void;
  readonly items: readonly T[];
  readonly totalItems?: number;
  readonly getKey: (item: T) => string;
  readonly renderItem: (item: T, layout: GalleryViewState<F, S>["layout"]) => ReactNode;
  readonly emptyState?: ReactNode;
  readonly noResultsState?: ReactNode;
  readonly noResultsClassName?: string | undefined;
  readonly errorState?: ReactNode;
  readonly notice?: ReactNode;
  readonly hasMore?: boolean;
  readonly loadingMore?: boolean;
  readonly onLoadMore?: (() => void) | undefined;
  readonly onVisibleItemsChange?: ((items: readonly T[]) => void) | undefined;
  readonly children?: ReactNode;
}

export function GalleryShell<T, F extends string, S extends string>({
  title,
  className,
  collectionClassName,
  active = true,
  view,
  query,
  onViewChange,
  onQueryChange,
  items,
  totalItems = items.length,
  getKey,
  renderItem,
  emptyState,
  noResultsState,
  noResultsClassName,
  errorState,
  notice,
  hasMore = false,
  loadingMore = false,
  onLoadMore,
  onVisibleItemsChange,
  children,
  ...toolbar
}: GalleryShellProps<T, F, S>): React.JSX.Element {
  const scrollRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const loadMoreRef = useRef(onLoadMore);
  loadMoreRef.current = onLoadMore;

  useEffect(() => {
    if (!active || !hasMore || loadingMore || !loadMoreRef.current) return;
    const root = scrollRef.current;
    const sentinel = sentinelRef.current;
    if (!root || !sentinel || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) loadMoreRef.current?.();
      },
      {root, rootMargin: "240px"},
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [active, hasMore, loadingMore, items.length]);

  const content = errorState ? <GalleryErrorState>{errorState}</GalleryErrorState>
    : totalItems === 0 ? <GalleryEmptyState>{emptyState ?? <div className="workbench-gallery__empty-card">还没有内容</div>}</GalleryEmptyState>
      : items.length === 0 ? <GalleryNoResults className={noResultsClassName}>{noResultsState ?? "没有匹配的内容"}</GalleryNoResults>
        : <>
          <GalleryCollection
            items={items}
            layout={view.layout}
            getKey={getKey}
            renderItem={renderItem}
            className={collectionClassName}
            scrollContainerRef={scrollRef}
            onVisibleItemsChange={onVisibleItemsChange}
          />
          {hasMore ? <div ref={sentinelRef} className="workbench-gallery__more">
            <button type="button" className="workbench-gallery__more-button" disabled={loadingMore} onClick={() => onLoadMore?.()}>
              {loadingMore ? "正在加载更多…" : "加载更多"}
            </button>
          </div> : null}
        </>;
  return <section className={["workbench-gallery", className].filter(Boolean).join(" ")} aria-label={title}>
    <GalleryToolbar {...toolbar} active={active} view={view} query={query}
      onViewChange={onViewChange} onQueryChange={onQueryChange} />
    <div ref={scrollRef} className="workbench-gallery__content">{notice}{content}</div>
    {children}
  </section>;
}
