/** Original pure Serde contracts from SDK 864a8e5 semantic-engine-api/src/lib.rs. */
export const SEMANTIC_ENGINE_ABI_VERSION = 1;
export type SemanticNamespace = 'accepted_concepts' | 'candidate_staging' | 'definition_claims' | 'source_passages';
export function semanticNamespaceTableName(namespace: SemanticNamespace): string {return namespace;}

/** Canonical host integers retain the original 64-bit Rust target width. */
export interface OpenRequest {
  readonly schema_version: number;
  readonly database_path: string;
  readonly namespace: SemanticNamespace;
  readonly dimension: bigint;
}
export interface SemanticVectorRow {
  readonly row_id: string;
  readonly representation_id: string;
  readonly subject_kind: string;
  readonly subject_id: string;
  readonly subject_revision: bigint;
  readonly representation_kind: string;
  readonly language: string;
  readonly input_sha256: string;
  readonly embedding_space_id: string;
  readonly generation: bigint;
  readonly vector: readonly number[];
  readonly created_at: string;
}
export type EngineRequest = {readonly operation: 'ensure_ready'}
  | {readonly operation: 'upsert'; readonly row: SemanticVectorRow}
  | {readonly operation: 'contains'; readonly row_id: string; readonly input_sha256: string}
  | {readonly operation: 'list_metadata'}
  | {readonly operation: 'search'; readonly query: readonly number[]; readonly limit: bigint}
  | {readonly operation: 'delete'; readonly row_id: string};
export interface SemanticVectorSearchHit {
  readonly row_id: string;
  readonly representation_id: string;
  readonly subject_id: string;
  readonly subject_revision: bigint;
  readonly distance: number;
}
export interface VectorWriteReceipt {
  readonly dataset_version: bigint;
  readonly inserted_rows: bigint;
  readonly updated_rows: bigint;
}
export interface StoredVectorMetadata {
  readonly row_id: string;
  readonly input_sha256: string;
  readonly vector_norm: number;
  readonly dataset_version: bigint;
}
export type EngineResponse = {readonly result: 'opened'}
  | {readonly result: 'ready'; readonly value: bigint}
  | {readonly result: 'upserted'; readonly value: VectorWriteReceipt}
  | {readonly result: 'contains'; readonly value: boolean}
  | {readonly result: 'metadata'; readonly value: readonly StoredVectorMetadata[]}
  | {readonly result: 'search_hits'; readonly value: readonly SemanticVectorSearchHit[]}
  | {readonly result: 'deleted'; readonly value: bigint};
export interface EngineErrorResponse {readonly code: string; readonly message: string}
export type EngineEnvelope = {readonly status: 'ok'; readonly payload: EngineResponse}
  | {readonly status: 'error'; readonly payload: EngineErrorResponse};

/** Original SemanticNamespace::table_name; these exact identifiers are persisted. */
export function semanticNamespaceTableName(namespace:SemanticNamespace):string{return namespace;}
