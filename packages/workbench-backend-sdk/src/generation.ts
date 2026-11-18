/** Migrated from packages/workbench-native-sdk/src/generation.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";
import {type PaperTemplateRef, PaperTemplateRefSerde} from "./candidate-contracts/template.js";

export interface LlmModelSelectionDraft {
  readonly "providerId": string;
  readonly "modelId": string;
  readonly "reasoningEffort": (string | null);
}

export const LlmModelSelectionDraftSerde: Serde<LlmModelSelectionDraft> = defineSerde<LlmModelSelectionDraft>({kind:'struct',denyUnknown:true,fields:{
  "providerId": {shape: {kind: 'string'}},
  "modelId": {shape: {kind: 'string'}},
  "reasoningEffort": {shape: {kind: 'option', item: {kind: 'string'}}}
}});

export interface DerivedViewInputRef {
  readonly "objectKind": string;
  readonly "objectId": string;
  readonly "objectRevision": bigint;
  readonly "selectionReason": string;
}

export const DerivedViewInputRefSerde: Serde<DerivedViewInputRef> = defineSerde<DerivedViewInputRef>({kind:'struct',denyUnknown:false,fields:{
  "objectKind": {shape: {kind: 'string'}},
  "objectId": {shape: {kind: 'string'}},
  "objectRevision": {shape: {kind: 'i64'}},
  "selectionReason": {shape: {kind: 'string'}}
}});

export interface AiScopeItemDraft {
  readonly "itemKind": string;
  readonly "objectId": string;
  readonly "parentObjectId": (string | null);
  readonly "contentSha256": (string | null);
  readonly "objectRevision": (bigint | null);
}

export const AiScopeItemDraftSerde: Serde<AiScopeItemDraft> = defineSerde<AiScopeItemDraft>({kind:'struct',denyUnknown:false,fields:{
  "itemKind": {shape: {kind: 'string'}},
  "objectId": {shape: {kind: 'string'}},
  "parentObjectId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "contentSha256": {shape: {kind: 'option', item: {kind: 'string'}}},
  "objectRevision": {shape: {kind: 'option', item: {kind: 'i64'}}}
}});

export interface AiTaskSpecDraft {
  readonly "taskKind": string;
  readonly "providerId": string;
  readonly "modelSelection": (LlmModelSelectionDraft | null);
  readonly "userGoal": string;
  readonly "pipelineVersion": string;
  readonly "promptVersion": string;
  readonly "outputSchemaVersion": bigint;
  readonly "maxInputTokens": bigint;
  readonly "maxOutputTokens": bigint;
  readonly "timeoutMs": bigint;
  readonly "scopeItems": readonly (AiScopeItemDraft)[];
  readonly "overviewFields": readonly (string)[];
  readonly "overviewProfileSelectionRevision": (bigint | null);
  readonly "paperTemplateRef": (PaperTemplateRef | null);
  readonly "suggestionCandidateKind": (string | null);
  readonly "matrixSynthesisContext": (AiMatrixSynthesisContextDraft | null);
  readonly "baseCandidateId": (string | null);
  readonly "baseCandidateRevision": (bigint | null);
  readonly "confirmedScopeHash": (string | null);
  readonly "cloudConsentVersion": (string | null);
}

export const AiTaskSpecDraftSerde: Serde<AiTaskSpecDraft> = defineSerde<AiTaskSpecDraft>({kind:'struct',denyUnknown:false,fields:{
  "taskKind": {shape: {kind: 'string'}},
  "providerId": {shape: {kind: 'string'}},
  "modelSelection": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => LlmModelSelectionDraftSerde.shape}}},
  "userGoal": {shape: {kind: 'string'}},
  "pipelineVersion": {shape: {kind: 'string'}},
  "promptVersion": {shape: {kind: 'string'}},
  "outputSchemaVersion": {shape: {kind: 'i64'}},
  "maxInputTokens": {shape: {kind: 'i64'}},
  "maxOutputTokens": {shape: {kind: 'i64'}},
  "timeoutMs": {shape: {kind: 'i64'}},
  "scopeItems": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => AiScopeItemDraftSerde.shape}}},
  "overviewFields": {shape: {kind: 'array', item: {kind: 'string'}}, default: []},
  "overviewProfileSelectionRevision": {shape: {kind: 'option', item: {kind: 'i64'}}},
  "paperTemplateRef": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => PaperTemplateRefSerde.shape}}},
  "suggestionCandidateKind": {shape: {kind: 'option', item: {kind: 'string'}}},
  "matrixSynthesisContext": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => AiMatrixSynthesisContextDraftSerde.shape}}},
  "baseCandidateId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "baseCandidateRevision": {shape: {kind: 'option', item: {kind: 'i64'}}},
  "confirmedScopeHash": {shape: {kind: 'option', item: {kind: 'string'}}},
  "cloudConsentVersion": {shape: {kind: 'option', item: {kind: 'string'}}}
}});

export interface AiMatrixSynthesisContextDraft {
  readonly "projectId": string;
  readonly "matrixId": string;
  readonly "matrixRevision": bigint;
  readonly "viewKind": string;
  readonly "title": string;
  readonly "scopeNote": string;
  readonly "inputs": readonly (DerivedViewInputRef)[];
}

export const AiMatrixSynthesisContextDraftSerde: Serde<AiMatrixSynthesisContextDraft> = defineSerde<AiMatrixSynthesisContextDraft>({kind:'struct',denyUnknown:true,fields:{
  "projectId": {shape: {kind: 'string'}},
  "matrixId": {shape: {kind: 'string'}},
  "matrixRevision": {shape: {kind: 'i64'}},
  "viewKind": {shape: {kind: 'string'}},
  "title": {shape: {kind: 'string'}},
  "scopeNote": {shape: {kind: 'string'}},
  "inputs": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => DerivedViewInputRefSerde.shape}}}
}});

export const SUGGESTION_CANDIDATE_KINDS = ["concept_suggestion_v1" , "definition_suggestion_v1" , "relation_suggestion_v1" , "attention_suggestion_v1" ,];

export interface AiMatrixSynthesisContext {
  readonly "projectId": string;
  readonly "matrixId": string;
  readonly "matrixRevision": bigint;
  readonly "viewKind": string;
  readonly "title": string;
  readonly "scopeNote": string;
  readonly "inputs": readonly (DerivedViewInputRef)[];
  readonly "evidenceAnchorIds": readonly (string)[];
}

export const AiMatrixSynthesisContextSerde: Serde<AiMatrixSynthesisContext> = defineSerde<AiMatrixSynthesisContext>({kind:'struct',denyUnknown:false,fields:{
  "projectId": {shape: {kind: 'string'}},
  "matrixId": {shape: {kind: 'string'}},
  "matrixRevision": {shape: {kind: 'i64'}},
  "viewKind": {shape: {kind: 'string'}},
  "title": {shape: {kind: 'string'}},
  "scopeNote": {shape: {kind: 'string'}},
  "inputs": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => DerivedViewInputRefSerde.shape}}},
  "evidenceAnchorIds": {shape: {kind: 'array', item: {kind: 'string'}}}
}});

export * as evidence from "./generation/evidence.js";
export * as provider from "./generation/provider.js";
