/** Migrated from packages/workbench-native-sdk/src/analysis_workflow/overview_task.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "../json-wire.js";
import type {SerdeResult, Serde, Shape} from "../serde.js";
import {defineSerde} from "../serde.js";
import {type PaperTemplateRef, PaperTemplateRefSerde} from "../candidate-contracts/template.js";
import {type LlmModelSelectionDraft, LlmModelSelectionDraftSerde} from "../generation.js";

export interface OverviewTaskInputV1 {
  readonly "paperId": string;
  readonly "attachmentIds": readonly (string)[];
  readonly "selectionRevision": bigint;
  readonly "template": (PaperTemplateRef | null);
  readonly "modelSelection": (LlmModelSelectionDraft | null);
}

export const OverviewTaskInputV1Serde: Serde<OverviewTaskInputV1> = defineSerde<OverviewTaskInputV1>({kind:'struct',denyUnknown:true,fields:{
  "paperId": {shape: {kind: 'string'}},
  "attachmentIds": {shape: {kind: 'array', item: {kind: 'string'}}},
  "selectionRevision": {shape: {kind: 'i64'}},
  "template": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => PaperTemplateRefSerde.shape}}},
  "modelSelection": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => LlmModelSelectionDraftSerde.shape}}}
}});
