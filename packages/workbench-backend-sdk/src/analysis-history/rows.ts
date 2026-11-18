/** Migrated from packages/workbench-native-sdk/src/analysis_history/rows.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "../json-wire.js";
import type {SerdeResult, Serde, Shape} from "../serde.js";
import {defineSerde} from "../serde.js";
import {type PaperAnalysisMessage, PaperAnalysisMessageSerde} from "./contracts.js";

export interface WorkflowRowV1 {
  readonly "id": string;
  readonly "conversationId": (string | null);
  readonly "paperId": string;
  readonly "contextSnapshotId": string;
  readonly "status": string;
  readonly "providerId": string;
  readonly "modelId": string;
  readonly "reasoningEffort": (string | null);
  readonly "promptSetVersion": string;
  readonly "activeTurnKind": (string | null);
  readonly "revision": bigint;
  readonly "supersedesWorkflowId": (string | null);
  readonly "createdAt": string;
  readonly "updatedAt": string;
  readonly "completedAt": (string | null);
}

export const WorkflowRowV1Serde: Serde<WorkflowRowV1> = defineSerde<WorkflowRowV1>({kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "conversationId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "paperId": {shape: {kind: 'string'}},
  "contextSnapshotId": {shape: {kind: 'string'}},
  "status": {shape: {kind: 'string'}},
  "providerId": {shape: {kind: 'string'}},
  "modelId": {shape: {kind: 'string'}},
  "reasoningEffort": {shape: {kind: 'option', item: {kind: 'string'}}},
  "promptSetVersion": {shape: {kind: 'string'}},
  "activeTurnKind": {shape: {kind: 'option', item: {kind: 'string'}}},
  "revision": {shape: {kind: 'i64'}},
  "supersedesWorkflowId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "createdAt": {shape: {kind: 'string'}},
  "updatedAt": {shape: {kind: 'string'}},
  "completedAt": {shape: {kind: 'option', item: {kind: 'string'}}}
}});

export interface TurnRowV1 {
  readonly "id": string;
  readonly "workflowId": string;
  readonly "ordinal": bigint;
  readonly "kind": string;
  readonly "status": string;
  readonly "candidateId": (string | null);
  readonly "createdAt": string;
  readonly "finishedAt": (string | null);
}

export const TurnRowV1Serde: Serde<TurnRowV1> = defineSerde<TurnRowV1>({kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "workflowId": {shape: {kind: 'string'}},
  "ordinal": {shape: {kind: 'i64'}},
  "kind": {shape: {kind: 'string'}},
  "status": {shape: {kind: 'string'}},
  "candidateId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "createdAt": {shape: {kind: 'string'}},
  "finishedAt": {shape: {kind: 'option', item: {kind: 'string'}}}
}});

export interface AttemptRowV1 {
  readonly "id": string;
  readonly "turnId": string;
  readonly "sharedConversationId": (string | null);
  readonly "sharedTurnOutcome": (string | null);
  readonly "sharedRequestId": (string | null);
  readonly "sharedTurnId": (string | null);
  readonly "sharedAiRunId": (string | null);
  readonly "sharedCandidateId": (string | null);
  readonly "sharedTerminalStatus": (string | null);
  readonly "attempt": bigint;
  readonly "status": string;
  readonly "normalizedMessages": readonly (PaperAnalysisMessage)[];
  readonly "providerId": string;
  readonly "modelId": string;
  readonly "reasoningEffort": (string | null);
  readonly "aiRunId": (string | null);
  readonly "candidateId": (string | null);
  readonly "inputHash": (string | null);
  readonly "outputHash": (string | null);
  readonly "inputTokens": (bigint | null);
  readonly "outputTokens": (bigint | null);
  readonly "errorCode": (string | null);
  readonly "errorMessage": (string | null);
  readonly "createdAt": string;
  readonly "startedAt": (string | null);
  readonly "finishedAt": (string | null);
  readonly "recoveryReason": (string | null);
  readonly "recoveryVersion": (bigint | null);
  readonly "recoveredAt": (string | null);
}

export const AttemptRowV1Serde: Serde<AttemptRowV1> = defineSerde<AttemptRowV1>({kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "turnId": {shape: {kind: 'string'}},
  "sharedConversationId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "sharedTurnOutcome": {shape: {kind: 'option', item: {kind: 'string'}}},
  "sharedRequestId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "sharedTurnId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "sharedAiRunId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "sharedCandidateId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "sharedTerminalStatus": {shape: {kind: 'option', item: {kind: 'string'}}},
  "attempt": {shape: {kind: 'i64'}},
  "status": {shape: {kind: 'string'}},
  "normalizedMessages": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => PaperAnalysisMessageSerde.shape}}},
  "providerId": {shape: {kind: 'string'}},
  "modelId": {shape: {kind: 'string'}},
  "reasoningEffort": {shape: {kind: 'option', item: {kind: 'string'}}},
  "aiRunId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "candidateId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "inputHash": {shape: {kind: 'option', item: {kind: 'string'}}},
  "outputHash": {shape: {kind: 'option', item: {kind: 'string'}}},
  "inputTokens": {shape: {kind: 'option', item: {kind: 'i64'}}},
  "outputTokens": {shape: {kind: 'option', item: {kind: 'i64'}}},
  "errorCode": {shape: {kind: 'option', item: {kind: 'string'}}},
  "errorMessage": {shape: {kind: 'option', item: {kind: 'string'}}},
  "createdAt": {shape: {kind: 'string'}},
  "startedAt": {shape: {kind: 'option', item: {kind: 'string'}}},
  "finishedAt": {shape: {kind: 'option', item: {kind: 'string'}}},
  "recoveryReason": {shape: {kind: 'option', item: {kind: 'string'}}},
  "recoveryVersion": {shape: {kind: 'option', item: {kind: 'i64'}}},
  "recoveredAt": {shape: {kind: 'option', item: {kind: 'string'}}}
}});

export interface CapturedWorkflowV1 {
  readonly "row": WorkflowRowV1;
  readonly "turns": readonly (CapturedTurnV1)[];
}

export const CapturedWorkflowV1Serde: Serde<CapturedWorkflowV1> = defineSerde<CapturedWorkflowV1>({kind:'struct',denyUnknown:true,fields:{
  "row": {shape: {kind: 'ref', resolve: () => WorkflowRowV1Serde.shape}},
  "turns": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => CapturedTurnV1Serde.shape}}}
}});

export interface CapturedTurnV1 {
  readonly "row": TurnRowV1;
  readonly "attempts": readonly (AttemptRowV1)[];
}

export const CapturedTurnV1Serde: Serde<CapturedTurnV1> = defineSerde<CapturedTurnV1>({kind:'struct',denyUnknown:true,fields:{
  "row": {shape: {kind: 'ref', resolve: () => TurnRowV1Serde.shape}},
  "attempts": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => AttemptRowV1Serde.shape}}}
}});
