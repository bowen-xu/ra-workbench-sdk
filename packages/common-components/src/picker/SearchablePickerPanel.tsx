import {useEffect, useMemo, useRef, useState, type JSX, type KeyboardEvent} from "react";
import {Search} from "lucide-react";
import type {SearchablePickerPanelProps} from "./types.js";

export function SearchablePickerPanel({
  options,
  selectedId,
  searchPlaceholder,
  listLabel,
  emptyText,
  itemIcon,
  autoFocus = true,
  disabled = false,
  className,
  onSelect,
  onDismiss,
}: SearchablePickerPanelProps): JSX.Element {
  const [query, setQuery] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length === 0) return options;
    return options.filter(item => {
      const haystack = `${item.title} ${item.subtitle ?? ""} ${item.searchText ?? ""}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [options, query]);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  const activeIndex = filtered.length === 0 ? 0 : Math.min(highlightedIndex, filtered.length - 1);

  const choose = (id: string, optionDisabled?: boolean): void => {
    if (disabled || optionDisabled) return;
    setQuery("");
    onSelect(id);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === "Escape") {
      if (onDismiss) {
        event.preventDefault();
        onDismiss();
      }
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlightedIndex(index => (filtered.length === 0 ? 0 : (index + 1) % filtered.length));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlightedIndex(index => (filtered.length === 0 ? 0 : (index - 1 + filtered.length) % filtered.length));
    } else if (event.key === "Enter") {
      const target = filtered[activeIndex];
      if (target && !target.disabled && !disabled) {
        event.preventDefault();
        choose(target.id, target.disabled);
      }
    }
  };

  return (
    <div className={`ra-searchable-picker-panel${className ? ` ${className}` : ""}`}>
      <div className="ra-searchable-picker-panel__search">
        <Search size={14} className="ra-searchable-picker-panel__search-icon" aria-hidden="true" />
        <input
          ref={inputRef}
          className="ra-searchable-picker-panel__input"
          value={query}
          onChange={event => {
            setQuery(event.target.value);
            setHighlightedIndex(0);
          }}
          onKeyDown={handleKeyDown}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
        />
      </div>
      <ul className="ra-searchable-picker-panel__list" role="listbox" aria-label={listLabel}>
        {filtered.length === 0 ? (
          <li className="ra-searchable-picker-panel__empty">{emptyText}</li>
        ) : (
          filtered.map((item, index) => {
            const isSelected = item.id === selectedId;
            const isHighlighted = index === activeIndex;
            return (
              <li key={item.id} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  disabled={Boolean(disabled || item.disabled)}
                  className={`ra-searchable-picker-panel__option${isHighlighted ? " is-highlighted" : ""}${isSelected ? " is-selected" : ""}`}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  onClick={() => choose(item.id, item.disabled)}
                >
                  {itemIcon ? <span className="ra-searchable-picker-panel__option-icon" aria-hidden="true">{itemIcon}</span> : null}
                  <span className="ra-searchable-picker-panel__option-text">
                    <strong>{item.title}</strong>
                    {item.subtitle ? <small>{item.subtitle}</small> : null}
                  </span>
                </button>
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
}
