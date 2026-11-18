/** Migrated from packages/workbench-native-sdk/src/retrieval_trace.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";

export const MARK_SENT_EXPECTED_ROWS = 1n;

export type TraceRejection =
  "not_found"
  | "query_mismatch"
  | "already_consumed"
  | "expired"
  | "context_hash_mismatch";

export const TraceRejectionSerde: Serde<TraceRejection> = defineSerde<TraceRejection>({kind:'enum',variants:[
{name:"not_found",shape:{kind:'unit'},unit:true},
{name:"query_mismatch",shape:{kind:'unit'},unit:true},
{name:"already_consumed",shape:{kind:'unit'},unit:true},
{name:"expired",shape:{kind:'unit'},unit:true},
{name:"context_hash_mismatch",shape:{kind:'unit'},unit:true}
]});

export interface MarkSentCondition {
  readonly "expectedRows": bigint;
  readonly "onMismatch": TraceRejection;
}

export const MarkSentConditionSerde: Serde<MarkSentCondition> = defineSerde<MarkSentCondition>({kind:'struct',denyUnknown:true,fields:{
  "expectedRows": {shape: {kind: 'u64'}},
  "onMismatch": {shape: {kind: 'ref', resolve: () => TraceRejectionSerde.shape}}
}});

export interface RetrievalTraceRow {
  readonly "paperId": (string | null);
  readonly "querySha256": string;
  readonly "status": string;
  readonly "contextText": string;
  readonly "contextSha256": string;
  readonly "expired": boolean;
}

export const RetrievalTraceRowSerde: Serde<RetrievalTraceRow> = defineSerde<RetrievalTraceRow>({kind:'struct',denyUnknown:true,fields:{
  "paperId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "querySha256": {shape: {kind: 'string'}},
  "status": {shape: {kind: 'string'}},
  "contextText": {shape: {kind: 'string'}},
  "contextSha256": {shape: {kind: 'string'}},
  "expired": {shape: {kind: 'bool'}}
}});

export const MARK_SENT_REJECTION:TraceRejection='already_consumed';
export const ORIGINAL_MARK_SENT:MarkSentCondition={expectedRows:MARK_SENT_EXPECTED_ROWS,onMismatch:MARK_SENT_REJECTION};
