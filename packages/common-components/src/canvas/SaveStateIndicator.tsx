import {Check, CircleAlert, Clock, LoaderCircle} from "lucide-react";
import type {AutosaveStatus} from "./autosave.js";
import type {CanvasHint} from "./types.js";

export interface SaveStateIndicatorProps {
  readonly status: AutosaveStatus;
  readonly message?: string;
  readonly hint?: CanvasHint;
}

export function SaveStateIndicator({status, message, hint: Hint}: SaveStateIndicatorProps): React.JSX.Element {
  const Icon = {saved: Check, dirty: Clock, saving: LoaderCircle, failed: CircleAlert}[status];
  const label = status === "saved" ? "已保存" : status === "dirty" ? "未保存" : status === "saving" ? "保存中" : "保存失败";
  const content = message ? `${label}：${message}` : label;
  const badge = <span className={`workbench-canvas-save-state ${status}`} role="status" aria-label={content} tabIndex={0}>
    <Icon aria-hidden="true" size={16} />
  </span>;
  return Hint ? <Hint content={content}>{badge}</Hint> : badge;
}
