import type {CatalogOperation} from '../catalog.js';
/** Migrated from packages/workbench-native-sdk/src/catalog/output.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "../json-wire.js";
import type {SerdeResult, Serde, Shape} from "../serde.js";
import {defineSerde} from "../serde.js";
import {type PaperConfirmationWireOutcomeV1, PaperConfirmationWireOutcomeV1Serde} from "../paper-confirmation/wire.js";
import {type ReadingHistoryInputV1, ReadingHistoryInputV1Serde} from "../reading-history.js";
import {type ReadingHistoryDecisionV1, ReadingHistoryDecisionV1Serde} from "../reading-history.js";
import {type BrowserCaptureInputV1, BrowserCaptureInputV1Serde} from "../browser-capture.js";
import {type BrowserCapturePreparationV1, BrowserCapturePreparationV1Serde} from "../browser-capture.js";
import {type WorkflowWireOutcomeV1, WorkflowWireOutcomeV1Serde} from "../analysis-workflow/wire.js";
import {type HistoryWireOutcomeV1, HistoryWireOutcomeV1Serde} from "../analysis-history.js";
import {type SearchDecision, SearchDecisionSerde} from "./bibliography.js";
import {type CandidatesPlan, CandidatesPlanSerde} from "./bibliography.js";
import {type CatalogQueryPlan, CatalogQueryPlanSerde} from "../catalog.js";
import {type CatalogProjectionOutcome, CatalogProjectionOutcomeSerde} from "../catalog.js";
import {type CatalogSaveOutcome, CatalogSaveOutcomeSerde} from "../catalog-save.js";
import {type ProjectionOutcome, ProjectionOutcomeSerde} from "../nal-query.js";
import {type PrepareOutcome, PrepareOutcomeSerde} from "../nal-query.js";
import {type BootstrapProbePreparationV1, BootstrapProbePreparationV1Serde} from "../nal-bootstrap/probes.js";
import {type BootstrapPreparationV1, BootstrapPreparationV1Serde} from "../nal-bootstrap/plans.js";
import {type NalAnnotationValidation, NalAnnotationValidationSerde} from "../nal-annotation-prepare.js";
import {type NalAnnotationPreparation, NalAnnotationPreparationSerde} from "../nal-annotation-prepare.js";
import {type NalMutationPreparation, NalMutationPreparationSerde} from "../nal-mutation/plans.js";
import {type DuplicateCandidateBitsV1, DuplicateCandidateBitsV1Serde} from "../duplicate-review.js";
import {type MergeOperation, MergeOperationSerde} from "../duplicate-review.js";
import {type DuplicateDecisionPreparationV1, DuplicateDecisionPreparationV1Serde} from "../duplicate-review.js";
import {type DuplicateDecisionCompletionV1, DuplicateDecisionCompletionV1Serde} from "../duplicate-review.js";
import {type PreparedDuplicateUndoV1, PreparedDuplicateUndoV1Serde} from "../duplicate-undo.js";
import {type MergePreparationV1, MergePreparationV1Serde} from "../duplicate-merge-prepare.js";
import {type LifecyclePreparationV1, LifecyclePreparationV1Serde} from "../literature-lifecycle.js";
import {type TrashCleanupPreparationV1, TrashCleanupPreparationV1Serde} from "../trash-cleanup.js";
import {type MetadataPreparationV1, MetadataPreparationV1Serde} from "../metadata/plans.js";
import {type BibtexPreparationV1, BibtexPreparationV1Serde} from "../import-jobs.js";
import {type ImportJobsProjectionOutcomeV1, ImportJobsProjectionOutcomeV1Serde} from "../import-jobs.js";
import {type DoiPreviewOutcomeV1, DoiPreviewOutcomeV1Serde} from "../doi-metadata.js";
import {type EvidenceWriteDecisionV1, EvidenceWriteDecisionV1Serde} from "../evidence-write.js";
import {type DerivedViewDecisionV1, DerivedViewDecisionV1Serde} from "../derived-view/manual.js";
import {type MatrixValidationDecisionV1, MatrixValidationDecisionV1Serde} from "../evidence-matrix.js";
import {type ReferenceRecordPreparationV1, ReferenceRecordPreparationV1Serde} from "../reference-records.js";
import {type AttachmentPreparationV1, AttachmentPreparationV1Serde} from "../attachments.js";
import {type PdfImportHeaderPreparationV1, PdfImportHeaderPreparationV1Serde} from "../pdf-import.js";
import {type DecodedPdfImportCandidateV1, DecodedPdfImportCandidateV1Serde} from "../pdf-import.js";
import {type ConceptPreparationV1, ConceptPreparationV1Serde} from "../concepts.js";
import {type ReadingUnitPreparationV1, ReadingUnitPreparationV1Serde} from "../reading-units.js";
import {type StructuredValidationOutcomeV1, StructuredValidationOutcomeV1Serde} from "../structured-validation.js";
import {type UnreviewedSelectionV1, UnreviewedSelectionV1Serde} from "../review-selection.js";
import {type EditableTemplateOutcomeV1, EditableTemplateOutcomeV1Serde} from "../editable-template.js";
import {type PaperContextOutcomeV1, PaperContextOutcomeV1Serde} from "../paper-context-wire.js";
import {type PaperRetrievalOutcomeV1, PaperRetrievalOutcomeV1Serde} from "../paper-retrieval.js";
import {type IndexWireOutcomeV1, IndexWireOutcomeV1Serde} from "../semantic-index/rules.js";
import {type ConceptRetrievalWireOutcomeV1, ConceptRetrievalWireOutcomeV1Serde} from "../concept-retrieval.js";
import {type ContextMetadataOutcomeV1, ContextMetadataOutcomeV1Serde} from "../context-metadata.js";

export type CatalogOutput =
  {readonly "kind": "paperConfirmation"; readonly "outcome": PaperConfirmationWireOutcomeV1}
  | {readonly "kind": "readingHistory"; readonly "input": ReadingHistoryInputV1; readonly "decision": ReadingHistoryDecisionV1}
  | {readonly "kind": "browserCapture"; readonly "input": BrowserCaptureInputV1; readonly "preparation": BrowserCapturePreparationV1}
  | {readonly "kind": "analysisWorkflow"; readonly "outcome": WorkflowWireOutcomeV1}
  | {readonly "kind": "analysisHistory"; readonly "outcome": HistoryWireOutcomeV1}
  | {readonly "kind": "bibliographySearch"; readonly "decision": SearchDecision}
  | {readonly "kind": "bibliographyCandidates"; readonly "plan": CandidatesPlan}
  | {readonly "kind": "plan"; readonly "plan": CatalogQueryPlan}
  | {readonly "kind": "selection"; readonly "ids": readonly (string)[]}
  | {readonly "kind": "projection"; readonly "outcome": CatalogProjectionOutcome}
  | {readonly "kind": "savePlan"; readonly "outcome": CatalogSaveOutcome}
  | {readonly "kind": "nalQueries"; readonly "outcome": ProjectionOutcome}
  | {readonly "kind": "nalQuerySavePlan"; readonly "outcome": PrepareOutcome}
  | {readonly "kind": "nalBootstrapProbes"; readonly "outcome": BootstrapProbePreparationV1}
  | {readonly "kind": "nalBootstrapPlan"; readonly "outcome": BootstrapPreparationV1}
  | {readonly "kind": "nalAnnotationValidation"; readonly "outcome": NalAnnotationValidation}
  | {readonly "kind": "nalAnnotationPreparation"; readonly "outcome": NalAnnotationPreparation}
  | {readonly "kind": "nalMutationPreparation"; readonly "outcome": NalMutationPreparation}
  | {readonly "kind": "duplicateCandidates"; readonly "items": readonly (DuplicateCandidateBitsV1)[]}
  | {readonly "kind": "mergeOperations"; readonly "items": readonly (MergeOperation)[]}
  | {readonly "kind": "duplicateDecisionPreparation"; readonly "outcome": DuplicateDecisionPreparationV1}
  | {readonly "kind": "duplicateDecisionCompletion"; readonly "outcome": DuplicateDecisionCompletionV1}
  | {readonly "kind": "duplicateUndoPreparation"; readonly "outcome": PreparedDuplicateUndoV1}
  | {readonly "kind": "duplicateMergePreparation"; readonly "outcome": MergePreparationV1}
  | {readonly "kind": "literatureLifecyclePreparation"; readonly "outcome": LifecyclePreparationV1}
  | {readonly "kind": "trashCleanupPreparation"; readonly "outcome": TrashCleanupPreparationV1}
  | {readonly "kind": "metadataPreparation"; readonly "outcome": MetadataPreparationV1}
  | {readonly "kind": "bibtexPreparation"; readonly "outcome": BibtexPreparationV1}
  | {readonly "kind": "importJobsProjection"; readonly "outcome": ImportJobsProjectionOutcomeV1}
  | {readonly "kind": "doiPreview"; readonly "outcome": DoiPreviewOutcomeV1}
  | {readonly "kind": "evidenceWriteDecision"; readonly "decision": EvidenceWriteDecisionV1}
  | {readonly "kind": "derivedViewDecision"; readonly "decision": DerivedViewDecisionV1}
  | {readonly "kind": "evidenceMatrixValidation"; readonly "decision": MatrixValidationDecisionV1}
  | {readonly "kind": "referenceRecordPreparation"; readonly "outcome": ReferenceRecordPreparationV1}
  | {readonly "kind": "literatureAttachmentPreparation"; readonly "outcome": AttachmentPreparationV1}
  | {readonly "kind": "pdfImportHeaderPreparation"; readonly "outcome": PdfImportHeaderPreparationV1}
  | {readonly "kind": "pdfImportCandidateDecoded"; readonly "outcome": DecodedPdfImportCandidateV1}
  | {readonly "kind": "researchConceptPreparation"; readonly "outcome": ConceptPreparationV1}
  | {readonly "kind": "readingUnitPreparation"; readonly "outcome": ReadingUnitPreparationV1}
  | {readonly "kind": "structuredValidation"; readonly "outcome": StructuredValidationOutcomeV1}
  | {readonly "kind": "unreviewedFields"; readonly "selection": UnreviewedSelectionV1}
  | {readonly "kind": "editableTemplate"; readonly "outcome": EditableTemplateOutcomeV1}
  | {readonly "kind": "paperContext"; readonly "outcome": PaperContextOutcomeV1}
  | {readonly "kind": "paperRetrievalTrace"; readonly "outcome": PaperRetrievalOutcomeV1}
  | {readonly "kind": "semanticIndex"; readonly "outcome": IndexWireOutcomeV1}
  | {readonly "kind": "conceptRetrieval"; readonly "outcome": ConceptRetrievalWireOutcomeV1}
  | {readonly "kind": "contextMetadata"; readonly "outcome": ContextMetadataOutcomeV1};

export const CatalogOutputSerde: Serde<CatalogOutput> = defineSerde<CatalogOutput>({kind:'enum',tag:"kind",variants:[
{name:"paperConfirmation",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => PaperConfirmationWireOutcomeV1Serde.shape}}
}}},
{name:"readingHistory",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => ReadingHistoryInputV1Serde.shape}},
  "decision": {shape: {kind: 'ref', resolve: () => ReadingHistoryDecisionV1Serde.shape}}
}}},
{name:"browserCapture",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => BrowserCaptureInputV1Serde.shape}},
  "preparation": {shape: {kind: 'ref', resolve: () => BrowserCapturePreparationV1Serde.shape}}
}}},
{name:"analysisWorkflow",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => WorkflowWireOutcomeV1Serde.shape}}
}}},
{name:"analysisHistory",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => HistoryWireOutcomeV1Serde.shape}}
}}},
{name:"bibliographySearch",shape:{kind:'struct',denyUnknown:true,fields:{
  "decision": {shape: {kind: 'ref', resolve: () => SearchDecisionSerde.shape}}
}}},
{name:"bibliographyCandidates",shape:{kind:'struct',denyUnknown:true,fields:{
  "plan": {shape: {kind: 'ref', resolve: () => CandidatesPlanSerde.shape}}
}}},
{name:"plan",shape:{kind:'struct',denyUnknown:true,fields:{
  "plan": {shape: {kind: 'ref', resolve: () => CatalogQueryPlanSerde.shape}}
}}},
{name:"selection",shape:{kind:'struct',denyUnknown:true,fields:{
  "ids": {shape: {kind: 'array', item: {kind: 'string'}}}
}}},
{name:"projection",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => CatalogProjectionOutcomeSerde.shape}}
}}},
{name:"savePlan",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => CatalogSaveOutcomeSerde.shape}}
}}},
{name:"nalQueries",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => ProjectionOutcomeSerde.shape}}
}}},
{name:"nalQuerySavePlan",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => PrepareOutcomeSerde.shape}}
}}},
{name:"nalBootstrapProbes",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => BootstrapProbePreparationV1Serde.shape}}
}}},
{name:"nalBootstrapPlan",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => BootstrapPreparationV1Serde.shape}}
}}},
{name:"nalAnnotationValidation",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => NalAnnotationValidationSerde.shape}}
}}},
{name:"nalAnnotationPreparation",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => NalAnnotationPreparationSerde.shape}}
}}},
{name:"nalMutationPreparation",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => NalMutationPreparationSerde.shape}}
}}},
{name:"duplicateCandidates",shape:{kind:'struct',denyUnknown:true,fields:{
  "items": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => DuplicateCandidateBitsV1Serde.shape}}}
}}},
{name:"mergeOperations",shape:{kind:'struct',denyUnknown:true,fields:{
  "items": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => MergeOperationSerde.shape}}}
}}},
{name:"duplicateDecisionPreparation",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => DuplicateDecisionPreparationV1Serde.shape}}
}}},
{name:"duplicateDecisionCompletion",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => DuplicateDecisionCompletionV1Serde.shape}}
}}},
{name:"duplicateUndoPreparation",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => PreparedDuplicateUndoV1Serde.shape}}
}}},
{name:"duplicateMergePreparation",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => MergePreparationV1Serde.shape}}
}}},
{name:"literatureLifecyclePreparation",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => LifecyclePreparationV1Serde.shape}}
}}},
{name:"trashCleanupPreparation",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => TrashCleanupPreparationV1Serde.shape}}
}}},
{name:"metadataPreparation",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => MetadataPreparationV1Serde.shape}}
}}},
{name:"bibtexPreparation",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => BibtexPreparationV1Serde.shape}}
}}},
{name:"importJobsProjection",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => ImportJobsProjectionOutcomeV1Serde.shape}}
}}},
{name:"doiPreview",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => DoiPreviewOutcomeV1Serde.shape}}
}}},
{name:"evidenceWriteDecision",shape:{kind:'struct',denyUnknown:true,fields:{
  "decision": {shape: {kind: 'ref', resolve: () => EvidenceWriteDecisionV1Serde.shape}}
}}},
{name:"derivedViewDecision",shape:{kind:'struct',denyUnknown:true,fields:{
  "decision": {shape: {kind: 'ref', resolve: () => DerivedViewDecisionV1Serde.shape}}
}}},
{name:"evidenceMatrixValidation",shape:{kind:'struct',denyUnknown:true,fields:{
  "decision": {shape: {kind: 'ref', resolve: () => MatrixValidationDecisionV1Serde.shape}}
}}},
{name:"referenceRecordPreparation",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => ReferenceRecordPreparationV1Serde.shape}}
}}},
{name:"literatureAttachmentPreparation",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => AttachmentPreparationV1Serde.shape}}
}}},
{name:"pdfImportHeaderPreparation",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => PdfImportHeaderPreparationV1Serde.shape}}
}}},
{name:"pdfImportCandidateDecoded",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => DecodedPdfImportCandidateV1Serde.shape}}
}}},
{name:"researchConceptPreparation",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => ConceptPreparationV1Serde.shape}}
}}},
{name:"readingUnitPreparation",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => ReadingUnitPreparationV1Serde.shape}}
}}},
{name:"structuredValidation",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => StructuredValidationOutcomeV1Serde.shape}}
}}},
{name:"unreviewedFields",shape:{kind:'struct',denyUnknown:true,fields:{
  "selection": {shape: {kind: 'ref', resolve: () => UnreviewedSelectionV1Serde.shape}}
}}},
{name:"editableTemplate",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => EditableTemplateOutcomeV1Serde.shape}}
}}},
{name:"paperContext",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => PaperContextOutcomeV1Serde.shape}}
}}},
{name:"paperRetrievalTrace",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => PaperRetrievalOutcomeV1Serde.shape}}
}}},
{name:"semanticIndex",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => IndexWireOutcomeV1Serde.shape}}
}}},
{name:"conceptRetrieval",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => ConceptRetrievalWireOutcomeV1Serde.shape}}
}}},
{name:"contextMetadata",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => ContextMetadataOutcomeV1Serde.shape}}
}}}
]});

export function catalogOutputOperation(value:CatalogOutput):CatalogOperation{return ({"paperConfirmation":"preparePaperConfirmation","browserCapture":"prepareBrowserCapture","readingHistory":"projectReadingHistory","analysisWorkflow":"decideAnalysisWorkflow","analysisHistory":"projectAnalysisHistory","bibliographyCandidates":"planBibliographyCandidates","bibliographySearch":"bibliographySearch","plan":"plan","selection":"select","projection":"project","savePlan":"prepareSave","nalQueries":"readNalQueries","nalQuerySavePlan":"prepareNalQuerySave","nalBootstrapProbes":"prepareNalBootstrapProbes","nalBootstrapPlan":"prepareNalBootstrap","nalAnnotationValidation":"validateNalAnnotation","nalAnnotationPreparation":"prepareNalAnnotation","nalMutationPreparation":"prepareNalMutation","duplicateCandidates":"projectDuplicateCandidates","mergeOperations":"projectMergeOperations","duplicateDecisionPreparation":"prepareDuplicateDecision","duplicateDecisionCompletion":"finishDuplicateDecision","duplicateUndoPreparation":"prepareDuplicateUndo","duplicateMergePreparation":"prepareDuplicateMerge","literatureLifecyclePreparation":"prepareLiteratureLifecycle","trashCleanupPreparation":"prepareTrashCleanup","metadataPreparation":"prepareMetadata","bibtexPreparation":"prepareBibtex","importJobsProjection":"projectImportJobs","doiPreview":"doiPreview","evidenceWriteDecision":"validateEvidenceWrite","derivedViewDecision":"decideDerivedView","evidenceMatrixValidation":"validateEvidenceMatrix","referenceRecordPreparation":"prepareReferenceRecord","literatureAttachmentPreparation":"prepareLiteratureAttachment","pdfImportHeaderPreparation":"preparePdfImportHeader","pdfImportCandidateDecoded":"decodePdfImportCandidate","researchConceptPreparation":"prepareResearchConcept","readingUnitPreparation":"prepareReadingUnit","structuredValidation":"validateStructured","unreviewedFields":"selectUnreviewedFields","editableTemplate":"validateEditableTemplate","paperContext":"preparePaperContext","paperRetrievalTrace":"decidePaperRetrievalTrace","semanticIndex":"prepareSemanticIndex","conceptRetrieval":"prepareConceptRetrieval","contextMetadata":"projectContextMetadata"} as const)[value["kind"]];}
