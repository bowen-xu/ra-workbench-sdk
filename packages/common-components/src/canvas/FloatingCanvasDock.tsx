import {Fragment, type CSSProperties, type ReactNode} from "react";
import {Eye, X} from "lucide-react";
import type {CanvasHint} from "./types.js";

export interface FloatingDockTab<T extends string> {
  readonly id: T;
  readonly label: string;
  readonly icon: ReactNode;
  readonly disabled?: boolean;
}

export interface FloatingCanvasDockProps<T extends string = string> {
  /** Which corner of the canvas the floating dock anchors to. Default `"right"`. */
  readonly side?: "left" | "right";
  readonly open: boolean;
  readonly tab?: T;
  readonly tabs?: readonly FloatingDockTab<T>[];
  readonly title: string;
  readonly toolbarLabel: string;
  readonly openLabel?: string;
  readonly hideLabel?: string;
  readonly openIcon?: ReactNode;
  /** Optional title rendered inside the expanded header strip when `tabs` is empty. */
  readonly headerTitle?: string;
  readonly width?: number;
  /** Extra classes for the root, so a consumer can scope its panel content styles. */
  readonly className?: string;
  readonly hint?: CanvasHint;
  readonly children: ReactNode;
  readonly onOpen: (tab: T) => void;
  readonly onHide: () => void;
}

/** A strip of buttons (or a single expand button when `tabs` is empty) floating
 * over the canvas grid; opened, it expands into a rounded floating panel. */
export function FloatingCanvasDock<T extends string = string>({
  side = "right",
  open,
  tab,
  tabs = [],
  title,
  toolbarLabel,
  openLabel = "显示面板",
  hideLabel = "隐藏面板",
  openIcon,
  headerTitle,
  width,
  className,
  hint: Hint,
  children,
  onOpen,
  onHide,
}: FloatingCanvasDockProps<T>): React.JSX.Element {
  const wrapHint = (content: string, element: React.ReactElement) => Hint ? <Hint content={content}>{element}</Hint> : element;
  const openTarget = (tab ?? tabs[0]?.id ?? "default") as T;

  const toggleButton = open
    ? wrapHint("隐藏", <button type="button" aria-label={hideLabel} onClick={onHide}><X aria-hidden="true" size={18} /></button>)
    : wrapHint(openLabel, <button type="button" aria-label={openLabel} onClick={() => onOpen(openTarget)}>{openIcon ?? <Eye aria-hidden="true" size={18} />}</button>);

  const tabButtons = tabs.map(({id, label, icon, disabled}) => <Fragment key={id}>{wrapHint(
    label,
    <button
      type="button"
      aria-label={label}
      aria-pressed={open && tab === id}
      disabled={disabled}
      onClick={() => onOpen(id)}
    >
      {icon}
    </button>,
  )}</Fragment>);

  const titleEl = open && tabs.length === 0 && headerTitle
    ? <span className="workbench-canvas-dock__title">{headerTitle}</span>
    : null;

  const strip = <div className="workbench-canvas-dock__strip" role="toolbar" aria-label={toolbarLabel}>
    {side === "left"
      ? <>{titleEl}{tabButtons}{toggleButton}</>
      : <>{toggleButton}{tabButtons}{titleEl}</>}
  </div>;

  const sideClass = side === "left" ? "workbench-canvas-dock--left" : "workbench-canvas-dock--right";
  const panelStyle: CSSProperties | undefined = width !== undefined ? {"--dock-width": `${width}px`} as CSSProperties : undefined;
  const rootClass = [`workbench-canvas-dock ${sideClass}`, open ? "workbench-canvas-panel" : "", className ?? ""].filter(Boolean).join(" ");

  return open
    ? <aside className={rootClass} style={panelStyle} aria-label={title}>
      {strip}
      <div className="workbench-canvas-panel__scroll">{children}</div>
    </aside>
    : <div className={rootClass}>{strip}</div>;
}
