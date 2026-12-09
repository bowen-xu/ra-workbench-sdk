import type {CatalogOperation} from '../catalog.js';
/** Migrated from packages/workbench-native-sdk/src/catalog/input.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {Serde} from "../serde.js";
import {defineSerde} from "../serde.js";
import {type PaperConfirmationWireInputV1, PaperConfirmationWireInputV1Serde} from "../paper-confirmation/wire.js";
import {type BrowserCaptureInputV1, BrowserCaptureInputV1Serde} from "../browser-capture.js";
import {type WorkflowWireInputV1, WorkflowWireInputV1Serde} from "../analysis-workflow/wire.js";
import {type HistoryWireInputV1, HistoryWireInputV1Serde} from "../analysis-history.js";
import {type AttachmentPrepareInputV1, AttachmentPrepareInputV1Serde} from "../attachments.js";
import {type StructuredValidationInputV1, StructuredValidationInputV1Serde} from "../structured-validation.js";
import {type UnreviewedSelectionInputV1, UnreviewedSelectionInputV1Serde} from "../review-selection.js";
import {type EditableTemplateInputV1, EditableTemplateInputV1Serde} from "../editable-template.js";
import {type PaperContextInputV1, PaperContextInputV1Serde} from "../paper-context-wire.js";
import {type IndexWireInputV1, IndexWireInputV1Serde} from "../semantic-index/rules.js";
import {type ConceptRetrievalWireInputV1, ConceptRetrievalWireInputV1Serde} from "../concept-retrieval.js";
import {type ContextMetadataRequestV1, ContextMetadataRequestV1Serde} from "../context-metadata.js";

export type CatalogInput =
  {readonly "kind": "preparePaperConfirmation"; readonly "input": PaperConfirmationWireInputV1}
  | {readonly "kind": "prepareBrowserCapture"; readonly "input": BrowserCaptureInputV1}
  | {readonly "kind": "decideAnalysisWorkflow"; readonly "input": WorkflowWireInputV1}
  | {readonly "kind": "projectAnalysisHistory"; readonly "input": HistoryWireInputV1}
  | {readonly "kind": "prepareLiteratureAttachment"; readonly "input": AttachmentPrepareInputV1}
  | {readonly "kind": "validateStructured"; readonly "input": StructuredValidationInputV1}
  | {readonly "kind": "selectUnreviewedFields"; readonly "input": UnreviewedSelectionInputV1}
  | {readonly "kind": "validateEditableTemplate"; readonly "input": EditableTemplateInputV1}
  | {readonly "kind": "preparePaperContext"; readonly "input": PaperContextInputV1}
  | {readonly "kind": "prepareSemanticIndex"; readonly "input": IndexWireInputV1}
  | {readonly "kind": "prepareConceptRetrieval"; readonly "input": ConceptRetrievalWireInputV1}
  | {readonly "kind": "projectContextMetadata"; readonly "input": ContextMetadataRequestV1};

export const CatalogInputSerde: Serde<CatalogInput> = defineSerde<CatalogInput>({kind:'enum',tag:"kind",variants:[
{name:"preparePaperConfirmation",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => PaperConfirmationWireInputV1Serde.shape}}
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
{name:"prepareLiteratureAttachment",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => AttachmentPrepareInputV1Serde.shape}}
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

export function catalogInputOperation(value:CatalogInput):CatalogOperation{return ({"preparePaperConfirmation":"preparePaperConfirmation","prepareBrowserCapture":"prepareBrowserCapture","decideAnalysisWorkflow":"decideAnalysisWorkflow","projectAnalysisHistory":"projectAnalysisHistory","prepareLiteratureAttachment":"prepareLiteratureAttachment","validateStructured":"validateStructured","selectUnreviewedFields":"selectUnreviewedFields","validateEditableTemplate":"validateEditableTemplate","preparePaperContext":"preparePaperContext","prepareSemanticIndex":"prepareSemanticIndex","prepareConceptRetrieval":"prepareConceptRetrieval","projectContextMetadata":"projectContextMetadata"} as const)[value["kind"]];}
