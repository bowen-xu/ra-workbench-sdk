export type {
  ReferenceFieldName,
  ReferenceFieldSource,
  ReferenceIdentityState,
  ReferenceMetadataField,
  ReferenceParseState,
  ReferenceRecord,
  ReferenceRecordDraft,
  ReferenceSemanticState,
  ReferenceUsageKind,
} from "./referenceRecord.js";
export { REFERENCE_FIELD_NAMES } from "./referenceRecord.js";
export type {
  EvidenceMatrix,
  EvidenceMatrixCell,
  EvidenceMatrixCellDraft,
  EvidenceMatrixDimension,
  EvidenceMatrixDraft,
  EvidenceMatrixStatement,
} from "./evidenceMatrix.js";
export type {
  DerivedResearchView,
  DerivedResearchViewDraft,
  DerivedResearchViewKind,
  DerivedViewInputRef,
  DerivedViewItem,
} from "./derivedView.js";
export { detectDoclingReferences, type DetectedReference } from "./doclingReferences.js";
