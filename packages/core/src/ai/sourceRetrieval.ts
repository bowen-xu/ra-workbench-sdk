/** Plugin-neutral source retrieval contracts for optional `source.retrieval` providers. */

export interface SourceRetrievalPreviewDraft {
  readonly clientRequestId: string;
  readonly scopeId?: string;
  readonly query: string;
}

export interface SourceRetrievalItem {
  readonly id: string;
  readonly label: string;
}

export interface SourceRetrievalSource {
  readonly anchorId: string;
  readonly itemId: string;
  readonly itemLabel: string;
  readonly sourceTitle: string;
  readonly pageIndex: number;
  readonly quoteExact: string;
  readonly selected: boolean;
}

export interface SourceRetrievalPreview {
  readonly traceId: string;
  readonly semanticStatus: "used" | "unavailable";
  readonly items: readonly SourceRetrievalItem[];
  readonly sources: readonly SourceRetrievalSource[];
  readonly selectedSourceCount: number;
  readonly externalSourceCount: number;
  readonly contextSha256: string;
  readonly expiresAt: string;
}

export interface SourceRetrievalService {
  preview(draft: SourceRetrievalPreviewDraft): Promise<SourceRetrievalPreview>;
  cancel(clientRequestId: string): Promise<boolean>;
}
