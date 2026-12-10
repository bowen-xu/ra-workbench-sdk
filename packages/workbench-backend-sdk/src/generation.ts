/** Migrated from packages/workbench-native-sdk/src/generation.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {Serde} from "./serde.js";
import {defineSerde} from "./serde.js";

export interface LlmModelSelectionDraft {
  readonly "providerId": string;
  readonly "modelId": string;
  readonly "reasoningEffort": (string | null);
}

export const LlmModelSelectionDraftSerde: Serde<LlmModelSelectionDraft> = defineSerde<LlmModelSelectionDraft>({kind: 'struct',denyUnknown:true,fields:{
  "providerId": {shape: {kind: 'string'}},
  "modelId": {shape: {kind: 'string'}},
  "reasoningEffort": {shape: {kind: 'option', item: {kind: 'string'}}}
}});

export interface AiScopeItemDraft {
  readonly "itemKind": string;
  readonly "objectId": string;
  readonly "parentObjectId": (string | null);
  readonly "contentSha256": (string | null);
  readonly "objectRevision": (bigint | null);
}

export const AiScopeItemDraftSerde: Serde<AiScopeItemDraft> = defineSerde<AiScopeItemDraft>({kind: 'struct',denyUnknown:false,fields:{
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
  readonly "templateRef": (JsonValue | null);
  readonly "suggestionCandidateKind": (string | null);
  readonly "matrixSynthesisContext": (JsonValue | null);
  readonly "baseCandidateId": (string | null);
  readonly "baseCandidateRevision": (bigint | null);
  readonly "confirmedScopeHash": (string | null);
  readonly "cloudConsentVersion": (string | null);
}

export const AiTaskSpecDraftSerde: Serde<AiTaskSpecDraft> = defineSerde<AiTaskSpecDraft>({kind: 'struct',denyUnknown:false,fields:{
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
  "templateRef": {shape: {kind: 'option', item: {kind: 'json'}}},
  "suggestionCandidateKind": {shape: {kind: 'option', item: {kind: 'string'}}},
  "matrixSynthesisContext": {shape: {kind: 'option', item: {kind: 'json'}}},
  "baseCandidateId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "baseCandidateRevision": {shape: {kind: 'option', item: {kind: 'i64'}}},
  "confirmedScopeHash": {shape: {kind: 'option', item: {kind: 'string'}}},
  "cloudConsentVersion": {shape: {kind: 'option', item: {kind: 'string'}}}
}});

export * as provider from "./generation/provider.js";
