export { HbsClient, type HbsClientOptions, type SyncClientState as HbsClientState } from "./client.js";
export { HbsCommitError, type HbsClientPort, type HbsCommitRequest, type HbsCommitReceipt, type HbsRepository, type MaybePromise } from "./ports.js";
export { type ModelSnapshot as HbsSnapshot, type Paragraph as HbsUnit, type ParagraphUpdate as HbsUnitUpdate, type ModelDraft as HbsDraft,
  paragraph, createDraft, planSave, finishPlan, planSynchronization, finishSynchronization, conflictingParagraphs, reviewUpdates } from "./model.js";
export { type HbsTextPolicy, type TextDiff, type TextChange, type TextPositionMap, textChanges } from "./textDiff.js";
export { mergeText, renderMerge, type MergePart, type ConflictChoice } from "./merge.js";
export { createTextPatch, applyTextPatch, applyParagraphUpdates, changedUpdates, type TextPatch, type ParagraphPatch } from "./patch.js";
export { type IncomingEdit, type IncomingChoice } from "./incoming.js";
export { type HbsPreservation, type HbsPreservationStore, MemoryHbsPreservationStore, capturePreservation, restorePreservation } from "./preservation.js";
export * from "./document.js";
export { HbsSession, type HbsSessionOptions, type HbsSessionState, type HbsHistoryEntry, type HbsHistoryPoint } from "./session.js";
export { createTextDocumentAdapter, createNoteDocumentAdapter, createStructuredDocumentAdapter } from "./adapters.js";
export { mapTextPosition } from "./structure/text.js";
export { createStructuralAdapter } from "./structure/adapter.js";
export type { StructurePolicy } from "./structure/diff.js";
export { compareTableRows, type TableRowComparison, type TableRowPair } from "./tableComparison.js";
export { projectDocumentReview } from "./reviewProjection.js";
export type { DocumentReviewFragment, DocumentReviewProjection, DocumentReviewProjectionOptions, DocumentReviewProjector } from "./reviewProjection.js";
