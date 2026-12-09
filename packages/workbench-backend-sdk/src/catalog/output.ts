import type {CatalogOperation} from '../catalog.js';
/** Migrated from packages/workbench-native-sdk/src/catalog/output.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {Serde} from "../serde.js";
import {defineSerde} from "../serde.js";
import {type PaperConfirmationWireOutcomeV1, PaperConfirmationWireOutcomeV1Serde} from "../paper-confirmation/wire.js";
import {type BrowserCaptureInputV1, BrowserCaptureInputV1Serde} from "../browser-capture.js";
import {type BrowserCapturePreparationV1, BrowserCapturePreparationV1Serde} from "../browser-capture.js";
import {type WorkflowWireOutcomeV1, WorkflowWireOutcomeV1Serde} from "../analysis-workflow/wire.js";
import {type HistoryWireOutcomeV1, HistoryWireOutcomeV1Serde} from "../analysis-history.js";
import {type AttachmentPreparationV1, AttachmentPreparationV1Serde} from "../attachments.js";
import {type StructuredValidationOutcomeV1, StructuredValidationOutcomeV1Serde} from "../structured-validation.js";
import {type UnreviewedSelectionV1, UnreviewedSelectionV1Serde} from "../review-selection.js";
import {type EditableTemplateOutcomeV1, EditableTemplateOutcomeV1Serde} from "../editable-template.js";
import {type PaperContextOutcomeV1, PaperContextOutcomeV1Serde} from "../paper-context-wire.js";
import {type IndexWireOutcomeV1, IndexWireOutcomeV1Serde} from "../semantic-index/rules.js";
import {type ConceptRetrievalWireOutcomeV1, ConceptRetrievalWireOutcomeV1Serde} from "../concept-retrieval.js";
import {type ContextMetadataOutcomeV1, ContextMetadataOutcomeV1Serde} from "../context-metadata.js";

export type CatalogOutput =
  {readonly "kind": "paperConfirmation"; readonly "outcome": PaperConfirmationWireOutcomeV1}
  | {readonly "kind": "browserCapture"; readonly "input": BrowserCaptureInputV1; readonly "preparation": BrowserCapturePreparationV1}
  | {readonly "kind": "analysisWorkflow"; readonly "outcome": WorkflowWireOutcomeV1}
  | {readonly "kind": "analysisHistory"; readonly "outcome": HistoryWireOutcomeV1}
  | {readonly "kind": "literatureAttachmentPreparation"; readonly "outcome": AttachmentPreparationV1}
  | {readonly "kind": "structuredValidation"; readonly "outcome": StructuredValidationOutcomeV1}
  | {readonly "kind": "unreviewedFields"; readonly "selection": UnreviewedSelectionV1}
  | {readonly "kind": "editableTemplate"; readonly "outcome": EditableTemplateOutcomeV1}
  | {readonly "kind": "paperContext"; readonly "outcome": PaperContextOutcomeV1}
  | {readonly "kind": "semanticIndex"; readonly "outcome": IndexWireOutcomeV1}
  | {readonly "kind": "conceptRetrieval"; readonly "outcome": ConceptRetrievalWireOutcomeV1}
  | {readonly "kind": "contextMetadata"; readonly "outcome": ContextMetadataOutcomeV1};

export const CatalogOutputSerde: Serde<CatalogOutput> = defineSerde<CatalogOutput>({kind:'enum',tag:"kind",variants:[
{name:"paperConfirmation",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => PaperConfirmationWireOutcomeV1Serde.shape}}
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
{name:"literatureAttachmentPreparation",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => AttachmentPreparationV1Serde.shape}}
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

export function catalogOutputOperation(value:CatalogOutput):CatalogOperation{return ({"paperConfirmation":"preparePaperConfirmation","browserCapture":"prepareBrowserCapture","analysisWorkflow":"decideAnalysisWorkflow","analysisHistory":"projectAnalysisHistory","literatureAttachmentPreparation":"prepareLiteratureAttachment","structuredValidation":"validateStructured","unreviewedFields":"selectUnreviewedFields","editableTemplate":"validateEditableTemplate","paperContext":"preparePaperContext","semanticIndex":"prepareSemanticIndex","conceptRetrieval":"prepareConceptRetrieval","contextMetadata":"projectContextMetadata"} as const)[value["kind"]];}
