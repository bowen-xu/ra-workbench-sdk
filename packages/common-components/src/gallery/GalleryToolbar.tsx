import {useEffect, useRef, type ReactElement, type ReactNode} from "react";
import {LayoutGrid, List, Search, X} from "lucide-react";
import type {GalleryChoice, GalleryHint, GalleryToolbarAction, GalleryViewState} from "./types.js";

export interface GalleryToolbarProps<F extends string, S extends string> {
  readonly active?: boolean;
  readonly view: GalleryViewState<F, S>;
  readonly query: string;
  readonly onViewChange: (change: Partial<GalleryViewState<F, S>>) => void;
  readonly onQueryChange: (query: string) => void;
  readonly filters?: readonly GalleryChoice<F>[];
  readonly sorts?: readonly GalleryChoice<S>[];
  readonly actions?: readonly GalleryToolbarAction[];
  /** Without it the icon buttons show no hint. */
  readonly hint?: GalleryHint | undefined;
  readonly searchLabel?: string;
  readonly searchPlaceholder?: string;
  readonly leading?: ReactNode;
}

const LAYOUTS = [{id: "grid", label: "网格", Icon: LayoutGrid}, {id: "list", label: "列表", Icon: List}] as const;
const Bare: GalleryHint = ({children}) => children;

function Segments<T extends string>({label, choices, selected, onSelect}: {
  readonly label: string;
  readonly choices: readonly GalleryChoice<T>[];
  readonly selected: T;
  readonly onSelect: (id: T) => void;
}): ReactElement {
  return <div className="workbench-gallery__segments" role="group" aria-label={label}>
    {choices.map(choice => <button key={choice.id} type="button" disabled={choice.disabled}
      aria-pressed={choice.disabled !== true && selected === choice.id} onClick={() => onSelect(choice.id)}>{choice.label}</button>)}
  </div>;
}

export function GalleryToolbar<F extends string, S extends string>({
  active = true,
  view,
  query,
  onViewChange,
  onQueryChange,
  filters,
  sorts,
  actions,
  hint: Hint = Bare,
  searchLabel = "搜索",
  searchPlaceholder = "搜索",
  leading,
}: GalleryToolbarProps<F, S>): ReactElement {
  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!active) return;
    const focusSearch = (event: globalThis.KeyboardEvent): void => {
      if (event.defaultPrevented || event.isComposing || event.shiftKey || event.altKey
        || !(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k") return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      event.preventDefault();
      searchRef.current?.focus();
      searchRef.current?.select();
    };
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, [active]);

  return <header className="workbench-gallery__toolbar">
    {leading}
    {filters && filters.length > 0 ? <Segments label="范围" choices={filters} selected={view.filter} onSelect={filter => onViewChange({filter})} /> : null}
    <label className="workbench-gallery__search">
      <Search aria-hidden="true" size={15} />
      <input ref={searchRef} type="search" aria-label={searchLabel} placeholder={searchPlaceholder} value={query}
        onChange={event => onQueryChange(event.target.value)}
        onKeyDown={event => {
          if (event.key !== "Escape" || event.nativeEvent.isComposing || query === "") return;
          event.preventDefault();
          onQueryChange("");
        }} />
      {query ? <button type="button" aria-label="清除搜索" onClick={() => {
        onQueryChange("");
        searchRef.current?.focus();
      }}><X aria-hidden="true" size={14} /></button> : <kbd aria-hidden="true">{/Mac|iPhone|iPad/u.test(navigator.platform) ? "⌘K" : "Ctrl K"}</kbd>}
    </label>
    {sorts && sorts.length > 0 ? <Segments label="排序" choices={sorts} selected={view.sort} onSelect={sort => onViewChange({sort})} /> : null}
    <div className="workbench-gallery__segments" role="group" aria-label="显示方式">
      {LAYOUTS.map(({id, label, Icon}) => <Hint key={id} content={label}>
        <button type="button" aria-label={label} aria-pressed={view.layout === id} onClick={() => onViewChange({layout: id})}><Icon aria-hidden="true" size={15} /></button>
      </Hint>)}
    </div>
    {actions?.map(action => <Hint key={action.id} content={action.label}>
      <button type="button" className={action.destructive ? "workbench-gallery__action workbench-gallery__action--danger" : "workbench-gallery__action"}
        aria-label={action.label} disabled={action.disabled} onClick={action.onClick}>{action.icon}</button>
    </Hint>)}
  </header>;
}
