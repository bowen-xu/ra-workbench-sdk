/** Migrated from packages/workbench-native-sdk/src/paper_retrieval.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";
import {type RetrievalTraceRow, RetrievalTraceRowSerde} from "./retrieval-trace.js";
import {type TraceDecision, TraceDecisionSerde} from "./literature-trace-protocol.js";

export const CAPABILITY_ID = "literature.paper-retrieval-trace";

export const CAPABILITY_VERSION = 1;

export interface PaperRetrievalInputV1 {
  readonly "paperId": string;
  readonly "query": string;
  readonly "row": (RetrievalTraceRow | null);
}

export const PaperRetrievalInputV1Serde: Serde<PaperRetrievalInputV1> = defineSerde<PaperRetrievalInputV1>({kind:'struct',denyUnknown:true,fields:{
  "paperId": {shape: {kind: 'string'}},
  "query": {shape: {kind: 'string'}},
  "row": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => RetrievalTraceRowSerde.shape}}, required: true}
}});

export interface PaperRetrievalOutcomeV1 {
  readonly "input": PaperRetrievalInputV1;
  readonly "decision": TraceDecision;
}

export const PaperRetrievalOutcomeV1Serde: Serde<PaperRetrievalOutcomeV1> = defineSerde<PaperRetrievalOutcomeV1>({kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => PaperRetrievalInputV1Serde.shape}},
  "decision": {shape: {kind: 'ref', resolve: () => TraceDecisionSerde.shape}}
}});
