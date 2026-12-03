import {useEffect, useRef, useState} from "react";
import {Crop, RotateCcw} from "lucide-react";
import type {CanvasHint} from "./types.js";

export interface ThumbnailCapturePanelProps {
  readonly custom: boolean;
  readonly revision: unknown;
  readonly take: () => Promise<Blob | undefined>;
  readonly onUseView: () => void;
  readonly onReset: () => void;
  readonly hint?: CanvasHint;
}

/** Live 2:1 thumbnail preview with Crop-from-frame and Reset-to-auto controls. */
export function ThumbnailCapturePanel({
  custom,
  revision,
  take,
  onUseView,
  onReset,
  hint: Hint,
}: ThumbnailCapturePanelProps): React.JSX.Element {
  const [url, setUrl] = useState<string>();
  const takeRef = useRef(take);
  takeRef.current = take;

  useEffect(() => {
    let cancelled = false;
    let created: string | undefined;
    const timer = setTimeout(() => {
      void takeRef.current().then(blob => {
        if (cancelled || !blob) return;
        created = URL.createObjectURL(blob);
        setUrl(created);
      });
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      if (created) URL.revokeObjectURL(created);
    };
  }, [revision, custom]);

  const resetBtn = <button type="button" aria-label="恢复自动截取" disabled={!custom} onClick={onReset}>
    <RotateCcw aria-hidden="true" size={16} />
  </button>;
  const cropBtn = <button type="button" aria-label="截取取景框" onClick={onUseView}>
    <Crop aria-hidden="true" size={17} />
  </button>;

  return <div className="workbench-canvas-thumbnail">
    <div className="workbench-canvas-thumbnail__preview">
      {url ? <img src={url} alt="当前缩略图" /> : <span className="workbench-canvas-thumbnail__empty">暂无内容</span>}
    </div>
    <div className="workbench-canvas-thumbnail__actions" role="toolbar" aria-label="缩略图操作">
      {Hint ? <Hint content="恢复自动截取">{resetBtn}</Hint> : resetBtn}
      {Hint ? <Hint content="截取取景框">{cropBtn}</Hint> : cropBtn}
    </div>
  </div>;
}
