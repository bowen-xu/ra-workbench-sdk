import type {SourceRetrievalPreview} from "@research-assistant/core/ai";
import type {JSX} from "react";

export interface PendingSourceRetrieval {
  readonly text: string;
  readonly preview?: SourceRetrievalPreview;
  readonly isLoading: boolean;
}

/** Generic Core source-retrieval preview control; optional `source.retrieval` plugins own query execution. */
export declare function SourceRetrievalControl(props: {
  readonly checked: boolean;
  readonly disabled: boolean;
  readonly label?: string;
  readonly pending?: PendingSourceRetrieval;
  readonly onCancel: () => void;
  readonly onChange: (checked: boolean) => void;
  readonly onConfirm: () => void;
}): JSX.Element;
