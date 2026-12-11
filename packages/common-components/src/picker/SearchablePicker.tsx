import {useEffect, useRef, useState, type JSX} from "react";
import {AtSign, ChevronDown} from "lucide-react";
import {SearchablePickerPanel} from "./SearchablePickerPanel.js";
import type {SearchablePickerProps} from "./types.js";

export function SearchablePicker({
  options,
  selectedId,
  placeholder,
  searchPlaceholder,
  dialogLabel,
  listLabel,
  emptyText,
  prefixIcon,
  itemIcon,
  showCaret = false,
  compact = false,
  disabled = false,
  onSelect,
}: SearchablePickerProps): JSX.Element {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const selected = options.find(item => item.id === selectedId);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent): void => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  return (
    <div className={`ra-searchable-picker${compact ? " is-compact" : ""}`} ref={rootRef}>
      <button
        type="button"
        className={`ra-searchable-picker__trigger${selected ? " has-value" : ""}`}
        aria-expanded={open}
        aria-haspopup="listbox"
        disabled={disabled}
        onClick={() => setOpen(prev => !prev)}
      >
        {prefixIcon !== null ? <span className="ra-searchable-picker__trigger-icon" aria-hidden="true">{prefixIcon ?? <AtSign size={14} />}</span> : null}
        {itemIcon ? <span className="ra-searchable-picker__trigger-icon" aria-hidden="true">{itemIcon}</span> : null}
        <span className="ra-searchable-picker__trigger-label">{selected ? selected.title : placeholder}</span>
        {selected?.meta ? <span className="ra-searchable-picker__trigger-meta">{selected.meta}</span> : null}
        {showCaret ? <ChevronDown size={14} className="ra-searchable-picker__trigger-meta" aria-hidden="true" /> : null}
      </button>

      {open && (
        <div className="ra-searchable-picker__popover" role="dialog" aria-label={dialogLabel}>
          <SearchablePickerPanel
            options={options}
            selectedId={selectedId}
            searchPlaceholder={searchPlaceholder}
            listLabel={listLabel}
            emptyText={emptyText}
            itemIcon={itemIcon}
            disabled={disabled}
            onSelect={id => {
              setOpen(false);
              onSelect(id);
            }}
            onDismiss={() => setOpen(false)}
          />
        </div>
      )}
    </div>
  );
}
