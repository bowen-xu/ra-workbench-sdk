import type {CSSProperties, Ref} from "react";
import {THUMBNAIL_ASPECT} from "./thumbnails.js";

export interface ThumbnailCropFrameProps {
  readonly frameRef: Ref<HTMLDivElement>;
  readonly aspect?: number;
}

/** Non-interactive 2:1 framing overlay shown over the canvas while positioning
 * a custom thumbnail crop. */
export function ThumbnailCropFrame({frameRef, aspect = THUMBNAIL_ASPECT}: ThumbnailCropFrameProps): React.JSX.Element {
  return <div className="workbench-canvas-frame" aria-hidden="true">
    <div
      ref={frameRef}
      className="workbench-canvas-frame__view"
      style={{aspectRatio: aspect, "--frame-aspect": aspect} as CSSProperties}
    />
  </div>;
}
