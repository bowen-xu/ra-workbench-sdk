import type {CatalogOperation} from '../catalog.js';
/** Migrated from packages/workbench-native-sdk/src/catalog/input.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "../json-wire.js";
import type {SerdeResult, Serde, Shape} from "../serde.js";
import {defineSerde} from "../serde.js";
import {type PaperConfirmationWireInputV1, PaperConfirmationWireInputV1Serde} from "../paper-confirmation/wire.js";
import {type ReadingHistoryInputV1, ReadingHistoryInputV1Serde} from "../reading-history.js";
import {type BrowserCaptureInputV1, BrowserCaptureInputV1Serde} from "../browser-capture.js";
import {type WorkflowWireInputV1, WorkflowWireInputV1Serde} from "../analysis-workflow/wire.js";
import {type HistoryWireInputV1, HistoryWireInputV1Serde} from "../analysis-history.js";
import {type SearchInput, SearchInputSerde} from "./bibliography.js";
import {type CandidatesInput, CandidatesInputSerde} from "./bibliography.js";
import {type CatalogRequest, CatalogRequestSerde} from "../catalog.js";
import {type CatalogSelectionRows, CatalogSelectionRowsSerde} from "../catalog.js";
import {type CatalogProjectionInput, CatalogProjectionInputSerde} from "../catalog.js";
import {type CatalogSaveInput, CatalogSaveInputSerde} from "../catalog-save.js";
import {type StoredRow, StoredRowSerde} from "../nal-query.js";
import {type SavePlan, SavePlanSerde} from "../nal-query.js";
import {type BootstrapSourceV1, BootstrapSourceV1Serde} from "../nal-bootstrap/source.js";
import {type BootstrapInputV1, BootstrapInputV1Serde} from "../nal-bootstrap.js";
import {type NalAnnotationRequest, NalAnnotationRequestSerde} from "../nal-annotation.js";
import {type NalAnnotationPrepareInput, NalAnnotationPrepareInputSerde} from "../nal-annotation-prepare.js";
import {type NalMutationPrepareInput, NalMutationPrepareInputSerde} from "../nal-mutation/plans.js";
import {type DataRows, DataRowsSerde} from "../data.js";
import {type DuplicateDecisionRequestV1, DuplicateDecisionRequestV1Serde} from "../duplicate-review.js";
import {type FinishDuplicateDecisionInputV1, FinishDuplicateDecisionInputV1Serde} from "../duplicate-review.js";
import {type UndoMergePrepareInputV1, UndoMergePrepareInputV1Serde} from "../duplicate-undo.js";
import {type MergePrepareInputV1, MergePrepareInputV1Serde} from "../duplicate-merge-prepare.js";
import {type LifecycleRequestV1, LifecycleRequestV1Serde} from "../literature-lifecycle.js";
import {type MetadataInputV1, MetadataInputV1Serde} from "../metadata/inputs.js";
import {type PrepareBibtexInputV1, PrepareBibtexInputV1Serde} from "../import-jobs.js";
import {type ImportJobsProjectionInputV1, ImportJobsProjectionInputV1Serde} from "../import-jobs.js";
import {type DoiPreviewInputV1, DoiPreviewInputV1Serde} from "../doi-metadata.js";
import {type EvidenceWriteInputV1, EvidenceWriteInputV1Serde} from "../evidence-write.js";
import {type DerivedViewInputV1, DerivedViewInputV1Serde} from "../derived-view/manual.js";
import {type MatrixValidationInputV1, MatrixValidationInputV1Serde} from "../evidence-matrix.js";
import {type ReferenceRecordPrepareInputV1, ReferenceRecordPrepareInputV1Serde} from "../reference-records.js";
import {type AttachmentPrepareInputV1, AttachmentPrepareInputV1Serde} from "../attachments.js";
import {type PdfImportCandidate, PdfImportCandidateSerde} from "../pdf-import.js";
import {type ConceptRequestV1, ConceptRequestV1Serde} from "../concepts.js";
import {type ReadingUnitRequestV1, ReadingUnitRequestV1Serde} from "../reading-units.js";
import {type StructuredValidationInputV1, StructuredValidationInputV1Serde} from "../structured-validation.js";
import {type UnreviewedSelectionInputV1, UnreviewedSelectionInputV1Serde} from "../review-selection.js";
import {type EditableTemplateInputV1, EditableTemplateInputV1Serde} from "../editable-template.js";
import {type PaperContextInputV1, PaperContextInputV1Serde} from "../paper-context-wire.js";
import {type PaperRetrievalInputV1, PaperRetrievalInputV1Serde} from "../paper-retrieval.js";
import {type IndexWireInputV1, IndexWireInputV1Serde} from "../semantic-index/rules.js";
import {type ConceptRetrievalWireInputV1, ConceptRetrievalWireInputV1Serde} from "../concept-retrieval.js";
import {type ContextMetadataRequestV1, ContextMetadataRequestV1Serde} from "../context-metadata.js";

export type CatalogInput =
  {readonly "kind": "preparePaperConfirmation"; readonly "input": PaperConfirmationWireInputV1}
  | {readonly "kind": "projectReadingHistory"; readonly "input": ReadingHistoryInputV1}
  | {readonly "kind": "prepareBrowserCapture"; readonly "input": BrowserCaptureInputV1}
  | {readonly "kind": "decideAnalysisWorkflow"; readonly "input": WorkflowWireInputV1}
  | {readonly "kind": "projectAnalysisHistory"; readonly "input": HistoryWireInputV1}
  | {readonly "kind": "bibliographySearch"; readonly "input": SearchInput}
  | {readonly "kind": "planBibliographyCandidates"; readonly "input": CandidatesInput}
  | {readonly "kind": "plan"; readonly "request": CatalogRequest}
  | {readonly "kind": "select"; readonly "selection": CatalogSelectionRows}
  | {readonly "kind": "project"; readonly "input": CatalogProjectionInput}
  | {readonly "kind": "prepareSave"; readonly "input": CatalogSaveInput}
  | {readonly "kind": "readNalQueries"; readonly "row": StoredRow}
  | {readonly "kind": "prepareNalQuerySave"; readonly "content": SavePlan}
  | {readonly "kind": "prepareNalBootstrapProbes"; readonly "source": BootstrapSourceV1}
  | {readonly "kind": "prepareNalBootstrap"; readonly "input": BootstrapInputV1}
  | {readonly "kind": "validateNalAnnotation"; readonly "request": NalAnnotationRequest}
  | {readonly "kind": "prepareNalAnnotation"; readonly "input": NalAnnotationPrepareInput}
  | {readonly "kind": "prepareNalMutation"; readonly "input": NalMutationPrepareInput}
  | {readonly "kind": "projectDuplicateCandidates"; readonly "rows": DataRows}
  | {readonly "kind": "projectMergeOperations"; readonly "rows": DataRows}
  | {readonly "kind": "prepareDuplicateDecision"; readonly "request": DuplicateDecisionRequestV1}
  | {readonly "kind": "finishDuplicateDecision"; readonly "input": FinishDuplicateDecisionInputV1}
  | {readonly "kind": "prepareDuplicateUndo"; readonly "input": UndoMergePrepareInputV1}
  | {readonly "kind": "prepareDuplicateMerge"; readonly "input": MergePrepareInputV1}
  | {readonly "kind": "prepareLiteratureLifecycle"; readonly "request": LifecycleRequestV1}
  | {readonly "kind": "prepareTrashCleanup"; }
  | {readonly "kind": "prepareMetadata"; readonly "input": MetadataInputV1}
  | {readonly "kind": "prepareBibtex"; readonly "input": PrepareBibtexInputV1}
  | {readonly "kind": "projectImportJobs"; readonly "input": ImportJobsProjectionInputV1}
  | {readonly "kind": "doiPreview"; readonly "input": DoiPreviewInputV1}
  | {readonly "kind": "validateEvidenceWrite"; readonly "input": EvidenceWriteInputV1}
  | {readonly "kind": "decideDerivedView"; readonly "input": DerivedViewInputV1}
  | {readonly "kind": "validateEvidenceMatrix"; readonly "input": MatrixValidationInputV1}
  | {readonly "kind": "prepareReferenceRecord"; readonly "input": ReferenceRecordPrepareInputV1}
  | {readonly "kind": "prepareLiteratureAttachment"; readonly "input": AttachmentPrepareInputV1}
  | {readonly "kind": "preparePdfImportHeader"; readonly "candidates": readonly (PdfImportCandidate)[]}
  | {readonly "kind": "decodePdfImportCandidate"; readonly "rawInput": string}
  | {readonly "kind": "prepareResearchConcept"; readonly "input": ConceptRequestV1}
  | {readonly "kind": "prepareReadingUnit"; readonly "input": ReadingUnitRequestV1}
  | {readonly "kind": "validateStructured"; readonly "input": StructuredValidationInputV1}
  | {readonly "kind": "selectUnreviewedFields"; readonly "input": UnreviewedSelectionInputV1}
  | {readonly "kind": "validateEditableTemplate"; readonly "input": EditableTemplateInputV1}
  | {readonly "kind": "preparePaperContext"; readonly "input": PaperContextInputV1}
  | {readonly "kind": "decidePaperRetrievalTrace"; readonly "input": PaperRetrievalInputV1}
  | {readonly "kind": "prepareSemanticIndex"; readonly "input": IndexWireInputV1}
  | {readonly "kind": "prepareConceptRetrieval"; readonly "input": ConceptRetrievalWireInputV1}
  | {readonly "kind": "projectContextMetadata"; readonly "input": ContextMetadataRequestV1};

export const CatalogInputSerde: Serde<CatalogInput> = defineSerde<CatalogInput>({kind:'enum',tag:"kind",variants:[
{name:"preparePaperConfirmation",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => PaperConfirmationWireInputV1Serde.shape}}
}}},
{name:"projectReadingHistory",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => ReadingHistoryInputV1Serde.shape}}
}}},
{name:"prepareBrowserCapture",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => BrowserCaptureInputV1Serde.shape}}
}}},
{name:"decideAnalysisWorkflow",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => WorkflowWireInputV1Serde.shape}}
}}},
{name:"projectAnalysisHistory",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => HistoryWireInputV1Serde.shape}}
}}},
{name:"bibliographySearch",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => SearchInputSerde.shape}}
}}},
{name:"planBibliographyCandidates",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => CandidatesInputSerde.shape}}
}}},
{name:"plan",shape:{kind:'struct',denyUnknown:true,fields:{
  "request": {shape: {kind: 'ref', resolve: () => CatalogRequestSerde.shape}}
}}},
{name:"select",shape:{kind:'struct',denyUnknown:true,fields:{
  "selection": {shape: {kind: 'ref', resolve: () => CatalogSelectionRowsSerde.shape}}
}}},
{name:"project",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => CatalogProjectionInputSerde.shape}}
}}},
{name:"prepareSave",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => CatalogSaveInputSerde.shape}}
}}},
{name:"readNalQueries",shape:{kind:'struct',denyUnknown:true,fields:{
  "row": {shape: {kind: 'ref', resolve: () => StoredRowSerde.shape}}
}}},
{name:"prepareNalQuerySave",shape:{kind:'struct',denyUnknown:true,fields:{
  "content": {shape: {kind: 'ref', resolve: () => SavePlanSerde.shape}}
}}},
{name:"prepareNalBootstrapProbes",shape:{kind:'struct',denyUnknown:true,fields:{
  "source": {shape: {kind: 'ref', resolve: () => BootstrapSourceV1Serde.shape}}
}}},
{name:"prepareNalBootstrap",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => BootstrapInputV1Serde.shape}}
}}},
{name:"validateNalAnnotation",shape:{kind:'struct',denyUnknown:true,fields:{
  "request": {shape: {kind: 'ref', resolve: () => NalAnnotationRequestSerde.shape}}
}}},
{name:"prepareNalAnnotation",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => NalAnnotationPrepareInputSerde.shape}}
}}},
{name:"prepareNalMutation",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => NalMutationPrepareInputSerde.shape}}
}}},
{name:"projectDuplicateCandidates",shape:{kind:'struct',denyUnknown:true,fields:{
  "rows": {shape: {kind: 'ref', resolve: () => DataRowsSerde.shape}}
}}},
{name:"projectMergeOperations",shape:{kind:'struct',denyUnknown:true,fields:{
  "rows": {shape: {kind: 'ref', resolve: () => DataRowsSerde.shape}}
}}},
{name:"prepareDuplicateDecision",shape:{kind:'struct',denyUnknown:true,fields:{
  "request": {shape: {kind: 'ref', resolve: () => DuplicateDecisionRequestV1Serde.shape}}
}}},
{name:"finishDuplicateDecision",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => FinishDuplicateDecisionInputV1Serde.shape}}
}}},
{name:"prepareDuplicateUndo",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => UndoMergePrepareInputV1Serde.shape}}
}}},
{name:"prepareDuplicateMerge",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => MergePrepareInputV1Serde.shape}}
}}},
{name:"prepareLiteratureLifecycle",shape:{kind:'struct',denyUnknown:true,fields:{
  "request": {shape: {kind: 'ref', resolve: () => LifecycleRequestV1Serde.shape}}
}}},
{name:"prepareTrashCleanup",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"prepareMetadata",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => MetadataInputV1Serde.shape}}
}}},
{name:"prepareBibtex",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => PrepareBibtexInputV1Serde.shape}}
}}},
{name:"projectImportJobs",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => ImportJobsProjectionInputV1Serde.shape}}
}}},
{name:"doiPreview",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => DoiPreviewInputV1Serde.shape}}
}}},
{name:"validateEvidenceWrite",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => EvidenceWriteInputV1Serde.shape}}
}}},
{name:"decideDerivedView",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => DerivedViewInputV1Serde.shape}}
}}},
{name:"validateEvidenceMatrix",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => MatrixValidationInputV1Serde.shape}}
}}},
{name:"prepareReferenceRecord",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => ReferenceRecordPrepareInputV1Serde.shape}}
}}},
{name:"prepareLiteratureAttachment",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => AttachmentPrepareInputV1Serde.shape}}
}}},
{name:"preparePdfImportHeader",shape:{kind:'struct',denyUnknown:true,fields:{
  "candidates": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => PdfImportCandidateSerde.shape}}}
}}},
{name:"decodePdfImportCandidate",shape:{kind:'struct',denyUnknown:true,fields:{
  "rawInput": {shape: {kind: 'string'}}
}}},
{name:"prepareResearchConcept",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => ConceptRequestV1Serde.shape}}
}}},
{name:"prepareReadingUnit",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => ReadingUnitRequestV1Serde.shape}}
}}},
{name:"validateStructured",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => StructuredValidationInputV1Serde.shape}}
}}},
{name:"selectUnreviewedFields",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => UnreviewedSelectionInputV1Serde.shape}}
}}},
{name:"validateEditableTemplate",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => EditableTemplateInputV1Serde.shape}}
}}},
{name:"preparePaperContext",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => PaperContextInputV1Serde.shape}}
}}},
{name:"decidePaperRetrievalTrace",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => PaperRetrievalInputV1Serde.shape}}
}}},
{name:"prepareSemanticIndex",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => IndexWireInputV1Serde.shape}}
}}},
{name:"prepareConceptRetrieval",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => ConceptRetrievalWireInputV1Serde.shape}}
}}},
{name:"projectContextMetadata",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => ContextMetadataRequestV1Serde.shape}}
}}}
]});

export function catalogInputOperation(value:CatalogInput):CatalogOperation{return ({"preparePaperConfirmation":"preparePaperConfirmation","prepareBrowserCapture":"prepareBrowserCapture","projectReadingHistory":"projectReadingHistory","decideAnalysisWorkflow":"decideAnalysisWorkflow","projectAnalysisHistory":"projectAnalysisHistory","planBibliographyCandidates":"planBibliographyCandidates","bibliographySearch":"bibliographySearch","plan":"plan","select":"select","project":"project","prepareSave":"prepareSave","readNalQueries":"readNalQueries","prepareNalQuerySave":"prepareNalQuerySave","prepareNalBootstrapProbes":"prepareNalBootstrapProbes","prepareNalBootstrap":"prepareNalBootstrap","validateNalAnnotation":"validateNalAnnotation","prepareNalAnnotation":"prepareNalAnnotation","prepareNalMutation":"prepareNalMutation","projectDuplicateCandidates":"projectDuplicateCandidates","projectMergeOperations":"projectMergeOperations","prepareDuplicateDecision":"prepareDuplicateDecision","finishDuplicateDecision":"finishDuplicateDecision","prepareDuplicateUndo":"prepareDuplicateUndo","prepareDuplicateMerge":"prepareDuplicateMerge","prepareLiteratureLifecycle":"prepareLiteratureLifecycle","prepareTrashCleanup":"prepareTrashCleanup","prepareMetadata":"prepareMetadata","prepareBibtex":"prepareBibtex","projectImportJobs":"projectImportJobs","doiPreview":"doiPreview","validateEvidenceWrite":"validateEvidenceWrite","decideDerivedView":"decideDerivedView","validateEvidenceMatrix":"validateEvidenceMatrix","prepareReferenceRecord":"prepareReferenceRecord","prepareLiteratureAttachment":"prepareLiteratureAttachment","preparePdfImportHeader":"preparePdfImportHeader","decodePdfImportCandidate":"decodePdfImportCandidate","prepareResearchConcept":"prepareResearchConcept","prepareReadingUnit":"prepareReadingUnit","validateStructured":"validateStructured","selectUnreviewedFields":"selectUnreviewedFields","validateEditableTemplate":"validateEditableTemplate","preparePaperContext":"preparePaperContext","decidePaperRetrievalTrace":"decidePaperRetrievalTrace","prepareSemanticIndex":"prepareSemanticIndex","prepareConceptRetrieval":"prepareConceptRetrieval","projectContextMetadata":"projectContextMetadata"} as const)[value["kind"]];}
