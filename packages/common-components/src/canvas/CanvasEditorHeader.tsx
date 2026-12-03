import type {ReactNode} from "react";
import {House, Star} from "lucide-react";
import type {AutosaveStatus} from "./autosave.js";
import {CanvasTitleInput} from "./CanvasTitleInput.js";
import {SaveStateIndicator} from "./SaveStateIndicator.js";
import type {CanvasHint} from "./types.js";

export interface CanvasEditorHeaderProps {
  readonly titleId: string;
  readonly title: string;
  readonly titleLabel: string;
  readonly titleMaxLength?: number;
  readonly onTitleChange: (title: string) => void;
  readonly onTitleDraftChange: (pending: boolean) => void;
  /** Shown only when the host does not render shared workspace tabs. */
  readonly onHome?: (() => void) | undefined;
  readonly homeLabel?: string;
  /** Optional plugin-specific controls placed between title and right actions. */
  readonly center?: ReactNode;
  readonly saveStatus: AutosaveStatus;
  readonly saveMessage?: string;
  readonly favorite: boolean;
  readonly favoriteLabel: string;
  readonly onFavoriteToggle: () => void;
  /** Typically an `ActionMenu` with `MoreHorizontal` trigger for export/import/etc. */
  readonly moreMenu?: ReactNode;
  readonly actionsLabel?: string;
  readonly hint?: CanvasHint;
}

/** Shared 40px canvas editor toolbar: optional Home button, inline title,
 * optional plugin center slot, and top-right Save indicator + Favorite + More menu. */
export function CanvasEditorHeader({
  titleId,
  title,
  titleLabel,
  titleMaxLength,
  onTitleChange,
  onTitleDraftChange,
  onHome,
  homeLabel = "返回列表",
  center,
  saveStatus,
  saveMessage,
  favorite,
  favoriteLabel,
  onFavoriteToggle,
  moreMenu,
  actionsLabel = "画布操作",
  hint: Hint,
}: CanvasEditorHeaderProps): React.JSX.Element {
  const homeButton = onHome
    ? <button className="workbench-canvas-icon-btn" type="button" aria-label={homeLabel} onClick={onHome}>
      <House aria-hidden="true" size={16} />
    </button>
    : null;
  const favButton = <button
    className="workbench-canvas-icon-btn"
    type="button"
    aria-label={favoriteLabel}
    aria-pressed={favorite}
    onClick={onFavoriteToggle}
  >
    <Star aria-hidden="true" fill={favorite ? "currentColor" : "none"} size={17} />
  </button>;

  return <header className="workbench-canvas-header">
    <div className="workbench-canvas-header__left">
      {homeButton ? (Hint ? <Hint content={homeLabel}>{homeButton}</Hint> : homeButton) : null}
      <CanvasTitleInput
        id={titleId}
        label={titleLabel}
        value={title}
        {...(titleMaxLength !== undefined ? {maxLength: titleMaxLength} : {})}
        onDraftChange={onTitleDraftChange}
        onChange={onTitleChange}
      />
    </div>
    {center ? <div className="workbench-canvas-header__center">{center}</div> : null}
    <div className="workbench-canvas-header__actions" role="toolbar" aria-label={actionsLabel}>
      <SaveStateIndicator status={saveStatus} {...(saveMessage !== undefined ? {message: saveMessage} : {})} {...(Hint ? {hint: Hint} : {})} />
      {Hint ? <Hint content={favoriteLabel}>{favButton}</Hint> : favButton}
      {moreMenu}
    </div>
  </header>;
}
