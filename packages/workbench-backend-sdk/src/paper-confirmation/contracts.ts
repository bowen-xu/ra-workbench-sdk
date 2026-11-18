/** Migrated from packages/workbench-native-sdk/src/paper_confirmation/contracts.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "../json-wire.js";
import type {SerdeResult, Serde, Shape} from "../serde.js";
import {defineSerde} from "../serde.js";
import {type AiOverviewFieldConfirmation, AiOverviewFieldConfirmationSerde} from "../candidate-review/contracts.js";
import {type AiCandidate, AiCandidateSerde} from "../candidate-review/contracts.js";

export interface AiOverviewConfirmationBatch {
  readonly "id": string;
  readonly "candidateId": string;
  readonly "candidateRevision": bigint;
  readonly "scopeKind": string;
  readonly "paperId": string;
  readonly "projectId": (string | null);
  readonly "idempotencyKey": string;
  readonly "createdAt": string;
  readonly "fieldConfirmations": readonly (AiOverviewFieldConfirmation)[];
  readonly "active": boolean;
  readonly "undoneAt": (string | null);
}

export const AiOverviewConfirmationBatchSerde: Serde<AiOverviewConfirmationBatch> = defineSerde<AiOverviewConfirmationBatch>({kind:'struct',denyUnknown:false,fields:{
  "id": {shape: {kind: 'string'}},
  "candidateId": {shape: {kind: 'string'}},
  "candidateRevision": {shape: {kind: 'i64'}},
  "scopeKind": {shape: {kind: 'string'}},
  "paperId": {shape: {kind: 'string'}},
  "projectId": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true},
  "idempotencyKey": {shape: {kind: 'string'}},
  "createdAt": {shape: {kind: 'string'}},
  "fieldConfirmations": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => AiOverviewFieldConfirmationSerde.shape}}},
  "active": {shape: {kind: 'bool'}},
  "undoneAt": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true}
}});

export interface AiOverviewFieldConfirmationDraft {
  readonly "candidateId": string;
  readonly "candidateRevision": bigint;
  readonly "fieldKinds": readonly (string)[];
  readonly "scopeKind": string;
  readonly "projectId": (string | null);
  readonly "idempotencyKey": string;
}

export const AiOverviewFieldConfirmationDraftSerde: Serde<AiOverviewFieldConfirmationDraft> = defineSerde<AiOverviewFieldConfirmationDraft>({kind:'struct',denyUnknown:false,fields:{
  "candidateId": {shape: {kind: 'string'}},
  "candidateRevision": {shape: {kind: 'i64'}},
  "fieldKinds": {shape: {kind: 'array', item: {kind: 'string'}}},
  "scopeKind": {shape: {kind: 'string'}},
  "projectId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "idempotencyKey": {shape: {kind: 'string'}}
}});

export interface AiOverviewConfirmationUndoDraft {
  readonly "batchId": string;
  readonly "idempotencyKey": string;
  readonly "fieldKind": (string | null);
}

export const AiOverviewConfirmationUndoDraftSerde: Serde<AiOverviewConfirmationUndoDraft> = defineSerde<AiOverviewConfirmationUndoDraft>({kind:'struct',denyUnknown:false,fields:{
  "batchId": {shape: {kind: 'string'}},
  "idempotencyKey": {shape: {kind: 'string'}},
  "fieldKind": {shape: {kind: 'option', item: {kind: 'string'}}}
}});

export interface AiOverviewConfirmationResult {
  readonly "candidate": AiCandidate;
  readonly "batch": AiOverviewConfirmationBatch;
}

export const AiOverviewConfirmationResultSerde: Serde<AiOverviewConfirmationResult> = defineSerde<AiOverviewConfirmationResult>({kind:'struct',denyUnknown:false,fields:{
  "candidate": {shape: {kind: 'ref', resolve: () => AiCandidateSerde.shape}},
  "batch": {shape: {kind: 'ref', resolve: () => AiOverviewConfirmationBatchSerde.shape}}
}});

export interface AiPaperReviewOverviewTargetDraft {
  readonly "candidateId": string;
  readonly "candidateRevision": bigint;
  readonly "fieldKinds": readonly (string)[];
}

export const AiPaperReviewOverviewTargetDraftSerde: Serde<AiPaperReviewOverviewTargetDraft> = defineSerde<AiPaperReviewOverviewTargetDraft>({kind:'struct',denyUnknown:false,fields:{
  "candidateId": {shape: {kind: 'string'}},
  "candidateRevision": {shape: {kind: 'i64'}},
  "fieldKinds": {shape: {kind: 'array', item: {kind: 'string'}}}
}});

export interface AiPaperReviewConfirmationDraft {
  readonly "paperId": string;
  readonly "projectId": (string | null);
  readonly "metadataFieldNames": readonly (string)[];
  readonly "overviewTargets": readonly (AiPaperReviewOverviewTargetDraft)[];
  readonly "idempotencyKey": string;
}

export const AiPaperReviewConfirmationDraftSerde: Serde<AiPaperReviewConfirmationDraft> = defineSerde<AiPaperReviewConfirmationDraft>({kind:'struct',denyUnknown:false,fields:{
  "paperId": {shape: {kind: 'string'}},
  "projectId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "metadataFieldNames": {shape: {kind: 'array', item: {kind: 'string'}}},
  "overviewTargets": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => AiPaperReviewOverviewTargetDraftSerde.shape}}},
  "idempotencyKey": {shape: {kind: 'string'}}
}});

export interface AiPaperReviewConfirmationUndoDraft {
  readonly "batchId": string;
  readonly "idempotencyKey": string;
}

export const AiPaperReviewConfirmationUndoDraftSerde: Serde<AiPaperReviewConfirmationUndoDraft> = defineSerde<AiPaperReviewConfirmationUndoDraft>({kind:'struct',denyUnknown:false,fields:{
  "batchId": {shape: {kind: 'string'}},
  "idempotencyKey": {shape: {kind: 'string'}}
}});

export interface AiPaperReviewMetadataConfirmation {
  readonly "id": string;
  readonly "fieldName": string;
  readonly "active": boolean;
  readonly "createdAt": string;
  readonly "undoneAt": (string | null);
}

export const AiPaperReviewMetadataConfirmationSerde: Serde<AiPaperReviewMetadataConfirmation> = defineSerde<AiPaperReviewMetadataConfirmation>({kind:'struct',denyUnknown:false,fields:{
  "id": {shape: {kind: 'string'}},
  "fieldName": {shape: {kind: 'string'}},
  "active": {shape: {kind: 'bool'}},
  "createdAt": {shape: {kind: 'string'}},
  "undoneAt": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true}
}});

export interface AiPaperReviewConfirmationBatch {
  readonly "id": string;
  readonly "paperId": string;
  readonly "projectId": (string | null);
  readonly "idempotencyKey": string;
  readonly "metadataConfirmations": readonly (AiPaperReviewMetadataConfirmation)[];
  readonly "overviewBatchIds": readonly (string)[];
  readonly "active": boolean;
  readonly "createdAt": string;
  readonly "undoneAt": (string | null);
}

export const AiPaperReviewConfirmationBatchSerde: Serde<AiPaperReviewConfirmationBatch> = defineSerde<AiPaperReviewConfirmationBatch>({kind:'struct',denyUnknown:false,fields:{
  "id": {shape: {kind: 'string'}},
  "paperId": {shape: {kind: 'string'}},
  "projectId": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true},
  "idempotencyKey": {shape: {kind: 'string'}},
  "metadataConfirmations": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => AiPaperReviewMetadataConfirmationSerde.shape}}},
  "overviewBatchIds": {shape: {kind: 'array', item: {kind: 'string'}}},
  "active": {shape: {kind: 'bool'}},
  "createdAt": {shape: {kind: 'string'}},
  "undoneAt": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true}
}});

export interface AiPaperReviewConfirmationResult {
  readonly "batch": AiPaperReviewConfirmationBatch;
  readonly "candidates": readonly (AiCandidate)[];
  readonly "moduleFailures": readonly (string)[];
}

export const AiPaperReviewConfirmationResultSerde: Serde<AiPaperReviewConfirmationResult> = defineSerde<AiPaperReviewConfirmationResult>({kind:'struct',denyUnknown:false,fields:{
  "batch": {shape: {kind: 'ref', resolve: () => AiPaperReviewConfirmationBatchSerde.shape}},
  "candidates": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => AiCandidateSerde.shape}}},
  "moduleFailures": {shape: {kind: 'array', item: {kind: 'string'}}}
}});
