import type {JsonOption} from '../binary-serde.js';
/** Migrated from packages/workbench-native-sdk/src/reading_history/contracts.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "../json-wire.js";
import type {SerdeResult, Serde, Shape} from "../serde.js";
import {defineSerde} from "../serde.js";
import {type PaperAiReadingSessionSummary, PaperAiReadingSessionSummarySerde} from "../paper-context-prepare.js";

export interface PaperAiReadingMessage {
  readonly "id": string;
  readonly "role": string;
  readonly "content": string;
}

export const PaperAiReadingMessageSerde: Serde<PaperAiReadingMessage> = defineSerde<PaperAiReadingMessage>({kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "role": {shape: {kind: 'string'}},
  "content": {shape: {kind: 'string'}}
}});

export interface PaperAiReadingTurn {
  readonly "id": string;
  readonly "sessionId": string;
  readonly "ordinal": bigint;
  readonly "userMessage": string;
  readonly "assistantMessage": string;
  readonly "messages": readonly (PaperAiReadingMessage)[];
  readonly "providerId": string;
  readonly "modelId": string;
  readonly "reasoningEffort": (string | null);
  readonly "contextWindowTokens": (bigint | null);
  readonly "contextWindowSource": (string | null);
  readonly "status": string;
  readonly "inputHash": (string | null);
  readonly "outputHash": (string | null);
  readonly "inputTokens": (bigint | null);
  readonly "outputTokens": (bigint | null);
  readonly "errorCode": (string | null);
  readonly "errorMessage": (string | null);
  readonly "conceptRetrievalEnabled": boolean;
  readonly "conceptRetrievalTraceId": (string | null);
  readonly "createdAt": string;
  readonly "finishedAt": (string | null);
}

export const PaperAiReadingTurnSerde: Serde<PaperAiReadingTurn> = defineSerde<PaperAiReadingTurn>({kind:'struct',denyUnknown:false,fields:{
  "id": {shape: {kind: 'string'}},
  "sessionId": {shape: {kind: 'string'}},
  "ordinal": {shape: {kind: 'i64'}},
  "userMessage": {shape: {kind: 'string'}},
  "assistantMessage": {shape: {kind: 'string'}},
  "messages": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => PaperAiReadingMessageSerde.shape}}},
  "providerId": {shape: {kind: 'string'}},
  "modelId": {shape: {kind: 'string'}},
  "reasoningEffort": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true},
  "contextWindowTokens": {shape: {kind: 'option', item: {kind: 'i64'}}, skipNone: true},
  "contextWindowSource": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true},
  "status": {shape: {kind: 'string'}},
  "inputHash": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true},
  "outputHash": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true},
  "inputTokens": {shape: {kind: 'option', item: {kind: 'i64'}}, skipNone: true},
  "outputTokens": {shape: {kind: 'option', item: {kind: 'i64'}}, skipNone: true},
  "errorCode": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true},
  "errorMessage": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true},
  "conceptRetrievalEnabled": {shape: {kind: 'bool'}},
  "conceptRetrievalTraceId": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true},
  "createdAt": {shape: {kind: 'string'}},
  "finishedAt": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true}
}});

export interface PaperAiReadingTurnDebugData {
  readonly "turnId": string;
  readonly "rawRequest": JsonOption;
  readonly "rawResponse": JsonOption;
}

export const PaperAiReadingTurnDebugDataSerde: Serde<PaperAiReadingTurnDebugData> = defineSerde<PaperAiReadingTurnDebugData>({kind:'struct',denyUnknown:false,fields:{
  "turnId": {shape: {kind: 'string'}},
  "rawRequest": {shape: {kind:'jsonOption',binaryTagged:false}},
  "rawResponse": {shape: {kind:'jsonOption',binaryTagged:false}}
}});

export interface PaperAiReadingSessionDetail {
  readonly "summary": PaperAiReadingSessionSummary;
  readonly "turns": readonly (PaperAiReadingTurn)[];
}

export const PaperAiReadingSessionDetailSerde: Serde<PaperAiReadingSessionDetail> = defineSerde<PaperAiReadingSessionDetail>({kind:'struct',denyUnknown:false,fields:{
  "summary": {shape: {kind: 'ref', resolve: () => PaperAiReadingSessionSummarySerde.shape}, flatten: true},
  "turns": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => PaperAiReadingTurnSerde.shape}}}
}});

export interface PaperReadingStructuredHistoryOption {
  readonly "workflowId": string;
  readonly "workflowRevision": bigint;
  readonly "workflowStatus": string;
  readonly "providerId": string;
  readonly "modelId": string;
  readonly "completedTurns": readonly (string)[];
  readonly "attachmentCount": bigint;
  readonly "updatedAt": string;
}

export const PaperReadingStructuredHistoryOptionSerde: Serde<PaperReadingStructuredHistoryOption> = defineSerde<PaperReadingStructuredHistoryOption>({kind:'struct',denyUnknown:false,fields:{
  "workflowId": {shape: {kind: 'string'}},
  "workflowRevision": {shape: {kind: 'i64'}},
  "workflowStatus": {shape: {kind: 'string'}},
  "providerId": {shape: {kind: 'string'}},
  "modelId": {shape: {kind: 'string'}},
  "completedTurns": {shape: {kind: 'array', item: {kind: 'string'}}},
  "attachmentCount": {shape: {kind: 'usize'}},
  "updatedAt": {shape: {kind: 'string'}}
}});

export interface PaperReadingBootstrapOptions {
  readonly "defaultKind": string;
  readonly "structuredHistory": (PaperReadingStructuredHistoryOption | null);
  readonly "unavailableReason": (string | null);
}

export const PaperReadingBootstrapOptionsSerde: Serde<PaperReadingBootstrapOptions> = defineSerde<PaperReadingBootstrapOptions>({kind:'struct',denyUnknown:false,fields:{
  "defaultKind": {shape: {kind: 'string'}},
  "structuredHistory": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => PaperReadingStructuredHistoryOptionSerde.shape}}, skipNone: true},
  "unavailableReason": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true}
}});

export type {PaperAiReadingSessionSummary} from "../paper-context-prepare.js";
export {PaperAiReadingSessionSummarySerde} from "../paper-context-prepare.js";
