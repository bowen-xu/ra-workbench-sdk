export type { ProjectDraft, ResearchProject } from "./project.js";
export { normalizeProjectDraft } from "./project.js";
export * from "./contentTrust.js";
export type {
  AnnotationDraft,
  AttachmentSummary,
  DuplicateCandidate,
  ImportJob,
  ImportResult,
  PdfImportCandidate,
  LiteratureAnnotation,
  LiteratureCreator,
  LiteratureDraft,
  LiteratureItem,
  MergeOperation,
  MetadataFieldDiff,
  MetadataPreview,
  MetadataSource,
  LiteratureType,
  PageText,
  ReadingStatus,
  ReadingPosition,
  SourceRect,
} from "./literature.js";
export { emptyLiteratureDraft, LITERATURE_TYPES } from "./literature.js";
export * from "./notes/index.js";
export type { CitationStyle, StructuredExportFormat } from "./citation.js";
export * from "./ai/index.js";
export {
  exportLiterature,
  formatBibliography,
  formatInTextCitation,
  literatureToCsl,
  parseBibtex,
} from "./citation.js";
