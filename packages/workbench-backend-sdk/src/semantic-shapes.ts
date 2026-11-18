/** Migrated from packages/semantic-engine-api/src/lib.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";
import type {SemanticNamespace} from "@research-assistant/semantic-engine-api";
import type {OpenRequest} from "@research-assistant/semantic-engine-api";
import type {SemanticVectorRow} from "@research-assistant/semantic-engine-api";
import type {EngineRequest} from "@research-assistant/semantic-engine-api";
import type {SemanticVectorSearchHit} from "@research-assistant/semantic-engine-api";
import type {VectorWriteReceipt} from "@research-assistant/semantic-engine-api";
import type {StoredVectorMetadata} from "@research-assistant/semantic-engine-api";
import type {EngineResponse} from "@research-assistant/semantic-engine-api";
import type {EngineErrorResponse} from "@research-assistant/semantic-engine-api";
import type {EngineEnvelope} from "@research-assistant/semantic-engine-api";

export const SEMANTIC_ENGINE_ABI_VERSION = 1;

export const SemanticNamespaceSerde: Serde<SemanticNamespace> = defineSerde<SemanticNamespace>({kind:'enum',variants:[
{name:"accepted_concepts",shape:{kind:'unit'},unit:true},
{name:"candidate_staging",shape:{kind:'unit'},unit:true},
{name:"definition_claims",shape:{kind:'unit'},unit:true},
{name:"source_passages",shape:{kind:'unit'},unit:true}
]});

export const OpenRequestSerde: Serde<OpenRequest> = defineSerde<OpenRequest>({kind:'struct',denyUnknown:false,fields:{
  "schema_version": {shape: {kind: 'u32'}},
  "database_path": {shape: {kind: 'string'}},
  "namespace": {shape: {kind: 'ref', resolve: () => SemanticNamespaceSerde.shape}},
  "dimension": {shape: {kind: 'usize'}}
}});

export const SemanticVectorRowSerde: Serde<SemanticVectorRow> = defineSerde<SemanticVectorRow>({kind:'struct',denyUnknown:false,fields:{
  "row_id": {shape: {kind: 'string'}},
  "representation_id": {shape: {kind: 'string'}},
  "subject_kind": {shape: {kind: 'string'}},
  "subject_id": {shape: {kind: 'string'}},
  "subject_revision": {shape: {kind: 'i64'}},
  "representation_kind": {shape: {kind: 'string'}},
  "language": {shape: {kind: 'string'}},
  "input_sha256": {shape: {kind: 'string'}},
  "embedding_space_id": {shape: {kind: 'string'}},
  "generation": {shape: {kind: 'i64'}},
  "vector": {shape: {kind: 'array', item: {kind: 'f32'}}},
  "created_at": {shape: {kind: 'string'}}
}});

export const EngineRequestSerde: Serde<EngineRequest> = defineSerde<EngineRequest>({kind:'enum',tag:"operation",variants:[
{name:"ensure_ready",shape:{kind:'unit'},unit:true},
{name:"upsert",shape:{kind:'struct',denyUnknown:false,fields:{
  "row": {shape: {kind: 'ref', resolve: () => SemanticVectorRowSerde.shape}}
}}},
{name:"contains",shape:{kind:'struct',denyUnknown:false,fields:{
  "row_id": {shape: {kind: 'string'}},
  "input_sha256": {shape: {kind: 'string'}}
}}},
{name:"list_metadata",shape:{kind:'unit'},unit:true},
{name:"search",shape:{kind:'struct',denyUnknown:false,fields:{
  "query": {shape: {kind: 'array', item: {kind: 'f32'}}},
  "limit": {shape: {kind: 'usize'}}
}}},
{name:"delete",shape:{kind:'struct',denyUnknown:false,fields:{
  "row_id": {shape: {kind: 'string'}}
}}}
]});

export const SemanticVectorSearchHitSerde: Serde<SemanticVectorSearchHit> = defineSerde<SemanticVectorSearchHit>({kind:'struct',denyUnknown:false,fields:{
  "row_id": {shape: {kind: 'string'}},
  "representation_id": {shape: {kind: 'string'}},
  "subject_id": {shape: {kind: 'string'}},
  "subject_revision": {shape: {kind: 'i64'}},
  "distance": {shape: {kind: 'f32'}}
}});

export const VectorWriteReceiptSerde: Serde<VectorWriteReceipt> = defineSerde<VectorWriteReceipt>({kind:'struct',denyUnknown:false,fields:{
  "dataset_version": {shape: {kind: 'u64'}},
  "inserted_rows": {shape: {kind: 'u64'}},
  "updated_rows": {shape: {kind: 'u64'}}
}});

export const StoredVectorMetadataSerde: Serde<StoredVectorMetadata> = defineSerde<StoredVectorMetadata>({kind:'struct',denyUnknown:false,fields:{
  "row_id": {shape: {kind: 'string'}},
  "input_sha256": {shape: {kind: 'string'}},
  "vector_norm": {shape: {kind: 'f32'}},
  "dataset_version": {shape: {kind: 'u64'}}
}});

export const EngineResponseSerde: Serde<EngineResponse> = defineSerde<EngineResponse>({kind:'enum',tag:"result",content:"value",variants:[
{name:"opened",shape:{kind:'unit'},unit:true},
{name:"ready",shape:{kind: 'u64'}},
{name:"upserted",shape:{kind: 'ref', resolve: () => VectorWriteReceiptSerde.shape}},
{name:"contains",shape:{kind: 'bool'}},
{name:"metadata",shape:{kind: 'array', item: {kind: 'ref', resolve: () => StoredVectorMetadataSerde.shape}}},
{name:"search_hits",shape:{kind: 'array', item: {kind: 'ref', resolve: () => SemanticVectorSearchHitSerde.shape}}},
{name:"deleted",shape:{kind: 'u64'}}
]});

export const EngineErrorResponseSerde: Serde<EngineErrorResponse> = defineSerde<EngineErrorResponse>({kind:'struct',denyUnknown:false,fields:{
  "code": {shape: {kind: 'string'}},
  "message": {shape: {kind: 'string'}}
}});

export const EngineEnvelopeSerde: Serde<EngineEnvelope> = defineSerde<EngineEnvelope>({kind:'enum',tag:"status",content:"payload",variants:[
{name:"ok",shape:{kind: 'ref', resolve: () => EngineResponseSerde.shape}},
{name:"error",shape:{kind: 'ref', resolve: () => EngineErrorResponseSerde.shape}}
]});

export type {SemanticNamespace, OpenRequest, SemanticVectorRow, EngineRequest, SemanticVectorSearchHit, VectorWriteReceipt, StoredVectorMetadata, EngineResponse, EngineErrorResponse, EngineEnvelope} from '@research-assistant/semantic-engine-api';
