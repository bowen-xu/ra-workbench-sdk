/** Migrated from packages/workbench-native-sdk/src/semantic_index.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";
import {type SemanticNamespace, SemanticNamespaceSerde} from "./semantic-shapes.js";
import {type SemanticVectorRow, SemanticVectorRowSerde} from "./semantic-shapes.js";

export interface PendingEmbeddingJob {
  readonly "jobId": string;
  readonly "recordId": string;
  readonly "namespace": SemanticNamespace;
  readonly "relativeDatabasePath": string;
  readonly "dimension": bigint;
  readonly "providerId": string;
  readonly "modelId": string;
  readonly "renderedText": string;
  readonly "row": SemanticVectorRow;
}

export const PendingEmbeddingJobSerde: Serde<PendingEmbeddingJob> = defineSerde<PendingEmbeddingJob>({kind:'struct',denyUnknown:false,fields:{
  "job_id": {shape: {kind: 'string'}},
  "record_id": {shape: {kind: 'string'}},
  "namespace": {shape: {kind: 'ref', resolve: () => SemanticNamespaceSerde.shape}},
  "relative_database_path": {shape: {kind: 'string'}},
  "dimension": {shape: {kind: 'usize'}},
  "provider_id": {shape: {kind: 'string'}},
  "model_id": {shape: {kind: 'string'}},
  "rendered_text": {shape: {kind: 'string'}},
  "row": {shape: {kind: 'ref', resolve: () => SemanticVectorRowSerde.shape}}
}});

export interface EmbeddingJobSummary {
  readonly "jobId": string;
  readonly "representationId": string;
  readonly "subjectKind": string;
  readonly "subjectId": string;
  readonly "status": string;
  readonly "attempt": bigint;
  readonly "errorCode": (string | null);
  readonly "createdAt": string;
  readonly "finishedAt": (string | null);
}

export const EmbeddingJobSummarySerde: Serde<EmbeddingJobSummary> = defineSerde<EmbeddingJobSummary>({kind:'struct',denyUnknown:false,fields:{
  "jobId": {shape: {kind: 'string'}},
  "representationId": {shape: {kind: 'string'}},
  "subjectKind": {shape: {kind: 'string'}},
  "subjectId": {shape: {kind: 'string'}},
  "status": {shape: {kind: 'string'}},
  "attempt": {shape: {kind: 'i64'}},
  "errorCode": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true},
  "createdAt": {shape: {kind: 'string'}},
  "finishedAt": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true}
}});

export interface SemanticIndexSpaceStatus {
  readonly "embeddingSpaceId": string;
  readonly "providerId": string;
  readonly "modelId": string;
  readonly "modelRevision": string;
  readonly "dimension": bigint;
  readonly "generation": bigint;
  readonly "generationStatus": string;
  readonly "namespace": string;
  readonly "readyCount": bigint;
  readonly "pendingCount": bigint;
  readonly "failedCount": bigint;
  readonly "staleCount": bigint;
}

export const SemanticIndexSpaceStatusSerde: Serde<SemanticIndexSpaceStatus> = defineSerde<SemanticIndexSpaceStatus>({kind:'struct',denyUnknown:false,fields:{
  "embeddingSpaceId": {shape: {kind: 'string'}},
  "providerId": {shape: {kind: 'string'}},
  "modelId": {shape: {kind: 'string'}},
  "modelRevision": {shape: {kind: 'string'}},
  "dimension": {shape: {kind: 'i64'}},
  "generation": {shape: {kind: 'i64'}},
  "generationStatus": {shape: {kind: 'string'}},
  "namespace": {shape: {kind: 'string'}},
  "readyCount": {shape: {kind: 'i64'}},
  "pendingCount": {shape: {kind: 'i64'}},
  "failedCount": {shape: {kind: 'i64'}},
  "staleCount": {shape: {kind: 'i64'}}
}});

export interface SemanticIndexStatus {
  readonly "spaces": readonly (SemanticIndexSpaceStatus)[];
  readonly "runningJobIds": readonly (string)[];
  readonly "reconciliationRequired": boolean;
}

export const SemanticIndexStatusSerde: Serde<SemanticIndexStatus> = defineSerde<SemanticIndexStatus>({kind:'struct',denyUnknown:false,fields:{
  "spaces": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => SemanticIndexSpaceStatusSerde.shape}}},
  "runningJobIds": {shape: {kind: 'array', item: {kind: 'string'}}},
  "reconciliationRequired": {shape: {kind: 'bool'}}
}});

export interface ReconciliationSummary {
  readonly "runId": string;
  readonly "status": string;
  readonly "checkedCount": bigint;
  readonly "missingCount": bigint;
  readonly "orphanCount": bigint;
  readonly "repairedCount": bigint;
  readonly "errorCode": (string | null);
  readonly "startedAt": string;
  readonly "finishedAt": (string | null);
}

export const ReconciliationSummarySerde: Serde<ReconciliationSummary> = defineSerde<ReconciliationSummary>({kind:'struct',denyUnknown:false,fields:{
  "runId": {shape: {kind: 'string'}},
  "status": {shape: {kind: 'string'}},
  "checkedCount": {shape: {kind: 'i64'}},
  "missingCount": {shape: {kind: 'i64'}},
  "orphanCount": {shape: {kind: 'i64'}},
  "repairedCount": {shape: {kind: 'i64'}},
  "errorCode": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true},
  "startedAt": {shape: {kind: 'string'}},
  "finishedAt": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true}
}});

export interface IndexGenerationSummary {
  readonly "generationId": string;
  readonly "embeddingSpaceId": string;
  readonly "namespace": string;
  readonly "generation": bigint;
  readonly "status": string;
  readonly "recordCount": bigint;
  readonly "readyCount": bigint;
  readonly "createdAt": string;
  readonly "activatedAt": (string | null);
}

export const IndexGenerationSummarySerde: Serde<IndexGenerationSummary> = defineSerde<IndexGenerationSummary>({kind:'struct',denyUnknown:false,fields:{
  "generationId": {shape: {kind: 'string'}},
  "embeddingSpaceId": {shape: {kind: 'string'}},
  "namespace": {shape: {kind: 'string'}},
  "generation": {shape: {kind: 'i64'}},
  "status": {shape: {kind: 'string'}},
  "recordCount": {shape: {kind: 'i64'}},
  "readyCount": {shape: {kind: 'i64'}},
  "createdAt": {shape: {kind: 'string'}},
  "activatedAt": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true}
}});

export interface ReconciliationGeneration {
  readonly "namespace": SemanticNamespace;
  readonly "relativeDatabasePath": string;
  readonly "dimension": bigint;
  readonly "records": readonly (ReconciliationRecord)[];
}

export const ReconciliationGenerationSerde: Serde<ReconciliationGeneration> = defineSerde<ReconciliationGeneration>({kind:'struct',denyUnknown:false,fields:{
  "namespace": {shape: {kind: 'ref', resolve: () => SemanticNamespaceSerde.shape}},
  "relativeDatabasePath": {shape: {kind: 'string'}},
  "dimension": {shape: {kind: 'usize'}},
  "records": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => ReconciliationRecordSerde.shape}}}
}});

export interface ReconciliationRecord {
  readonly "recordId": string;
  readonly "representationId": string;
  readonly "lanceRowId": string;
  readonly "inputSha256": string;
  readonly "status": string;
}

export const ReconciliationRecordSerde: Serde<ReconciliationRecord> = defineSerde<ReconciliationRecord>({kind:'struct',denyUnknown:false,fields:{
  "recordId": {shape: {kind: 'string'}},
  "representationId": {shape: {kind: 'string'}},
  "lanceRowId": {shape: {kind: 'string'}},
  "inputSha256": {shape: {kind: 'string'}},
  "status": {shape: {kind: 'string'}}
}});

export interface ReconciliationCounts {
  readonly "checked": bigint;
  readonly "missing": bigint;
  readonly "orphan": bigint;
  readonly "repaired": bigint;
}

/** Original derived Default: semantic_index.rs:164–172. */
export function reconciliationCountsDefault(): ReconciliationCounts {
  return {checked: 0n, missing: 0n, orphan: 0n, repaired: 0n};
}

export const ReconciliationCountsSerde: Serde<ReconciliationCounts> = defineSerde<ReconciliationCounts>({kind:'struct',denyUnknown:false,fields:{
  "checked": {shape: {kind: 'i64'}},
  "missing": {shape: {kind: 'i64'}},
  "orphan": {shape: {kind: 'i64'}},
  "repaired": {shape: {kind: 'i64'}}
}});

export function decodeNamespace(value:string):SemanticNamespace{
 if(value==='accepted_concepts'||value==='candidate_staging'||value==='definition_claims'||value==='source_passages')return value;
 throw new Error('语义索引 namespace 无效');
}
/** Original scalar-read ordering and exact failure ownership are retained. */
export function decodePendingJob<E>(text:(index:number)=>string,integer:(index:number)=>bigint,invalid:(message:string)=>E):PendingEmbeddingJob{
 const namespaceText=text(2),dimension=integer(4),generation=integer(14),jobId=text(0),recordId=text(1);
 let namespace:SemanticNamespace;try{namespace=decodeNamespace(namespaceText);}catch{throw invalid('语义索引 namespace 无效');}
 const relativeDatabasePath=text(3);if(dimension<0n)throw invalid('向量维度无效');
 const providerId=text(16),modelId=text(17),renderedText=text(18);
 const row:SemanticVectorRow={row_id:text(5),representation_id:text(6),subject_kind:text(7),subject_id:text(8),subject_revision:integer(9),
  representation_kind:text(10),language:text(11),input_sha256:text(12),embedding_space_id:text(13),generation,vector:[],created_at:text(15)};
 return {jobId,recordId,namespace,relativeDatabasePath,dimension,providerId,modelId,renderedText,row};
}

export * as rules from "./semantic-index/rules.js";
