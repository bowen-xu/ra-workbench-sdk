import {useEffect, useRef, useState} from "react";
import {storesText} from "./saveKeys.js";

export interface CanvasTitleInputProps {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly maxLength?: number;
  readonly onChange: (value: string) => void;
  /** Whether a name is typed that is not stored yet. */
  readonly onDraftChange: (pending: boolean) => void;
}

/** The name in a canvas editor's toolbar. Double-click, Enter or F2 edits it,
 * and it is stored when left or saved, so a half-typed name never is. */
export function CanvasTitleInput({id, label, value, maxLength, onChange, onDraftChange}: CanvasTitleInputProps): React.JSX.Element {
  const ref = useRef<HTMLInputElement>(null);
  const returnTo = useRef<Element | null>(null);
  // Moving the focus away by key must not store a second time, or a cancelled name.
  const leaving = useRef(false);
  const [draft, setDraft] = useState<string>();
  const editing = draft !== undefined;
  const pending = editing && draft.trim() !== "" && draft.trim() !== value;
  useEffect(() => onDraftChange(pending), [pending, onDraftChange]);
  useEffect(() => () => onDraftChange(false), [onDraftChange]);
  useEffect(() => {
    if (editing) ref.current?.select();
  }, [editing]);

  const begin = () => {
    if (editing) return;
    returnTo.current = document.activeElement;
    ref.current?.focus();
    setDraft(value);
  };
  const store = () => {
    if (pending) onChange(draft.trim());
  };
  const leave = () => {
    leaving.current = true;
    setDraft(undefined);
    // Back to the canvas, whose keys work again.
    if (returnTo.current instanceof HTMLElement && returnTo.current !== ref.current && returnTo.current !== document.body && returnTo.current.isConnected) {
      returnTo.current.focus({preventScroll: true});
    } else {
      ref.current?.blur();
    }
    leaving.current = false;
  };

  return <input
    ref={ref}
    id={id}
    className="workbench-canvas-title-input"
    aria-label={label}
    maxLength={maxLength}
    readOnly={!editing}
    value={draft ?? value}
    // A single click leaves the focus where it is.
    onMouseDown={event => { if (!editing) event.preventDefault(); }}
    onDoubleClick={begin}
    onChange={event => setDraft(event.target.value)}
    onBlur={() => {
      if (leaving.current) return;
      store();
      setDraft(undefined);
    }}
    onKeyDown={event => {
      if (event.nativeEvent.isComposing || event.keyCode === 229) return;
      if (!editing) {
        if (event.key !== "Enter" && event.key !== "F2") return;
        event.preventDefault();
        begin();
      } else if (event.key === "Enter") {
        event.preventDefault();
        store();
        leave();
      } else if (event.key === "Escape") {
        event.preventDefault();
        leave();
      } else if (storesText(event)) {
        store();
      }
    }}
  />;
}
