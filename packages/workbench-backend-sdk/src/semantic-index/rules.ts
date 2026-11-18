import {rustEqual} from '../rust-values.js';
/** Migrated from packages/workbench-native-sdk/src/semantic_index/rules.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "../json-wire.js";
import type {SerdeResult, Serde, Shape} from "../serde.js";
import {defineSerde} from "../serde.js";
import {type SemanticIndexSpaceStatus, SemanticIndexSpaceStatusSerde} from "../semantic-index.js";
import {type EmbeddingJobSummary, EmbeddingJobSummarySerde} from "../semantic-index.js";
import {type ReconciliationRecord, ReconciliationRecordSerde} from "../semantic-index.js";

export const CAPABILITY_ID = "literature.semantic-index";

export const CAPABILITY_VERSION = 1;

export type IndexInputV1 =
  {readonly "stage": "status"; readonly "spaces": readonly (SemanticIndexSpaceStatus)[]}
  | {readonly "stage": "retry"; readonly "record_status": string; readonly "latest": (EmbeddingJobSummary | null)}
  | {readonly "stage": "running"; readonly "changed": bigint}
  | {readonly "stage": "ready"; readonly "changed": bigint}
  | {readonly "stage": "activate"; readonly "status": string; readonly "pending": bigint}
  | {readonly "stage": "space"; readonly "exists": boolean}
  | {readonly "stage": "repairState"; readonly "status": string}
  | {readonly "stage": "reconcileRecord"; readonly "record": ReconciliationRecord; readonly "stored": (StoredIndexRowV1 | null)};

export const IndexInputV1Serde: Serde<IndexInputV1> = defineSerde<IndexInputV1>({kind:'enum',tag:"stage",variants:[
{name:"status",shape:{kind:'struct',denyUnknown:true,fields:{
  "spaces": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => SemanticIndexSpaceStatusSerde.shape}}}
}}},
{name:"retry",shape:{kind:'struct',denyUnknown:true,fields:{
  "record_status": {shape: {kind: 'string'}},
  "latest": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => EmbeddingJobSummarySerde.shape}}}
}}},
{name:"running",shape:{kind:'struct',denyUnknown:true,fields:{
  "changed": {shape: {kind: 'usize'}}
}}},
{name:"ready",shape:{kind:'struct',denyUnknown:true,fields:{
  "changed": {shape: {kind: 'usize'}}
}}},
{name:"activate",shape:{kind:'struct',denyUnknown:true,fields:{
  "status": {shape: {kind: 'string'}},
  "pending": {shape: {kind: 'i64'}}
}}},
{name:"space",shape:{kind:'struct',denyUnknown:true,fields:{
  "exists": {shape: {kind: 'bool'}}
}}},
{name:"repairState",shape:{kind:'struct',denyUnknown:true,fields:{
  "status": {shape: {kind: 'string'}}
}}},
{name:"reconcileRecord",shape:{kind:'struct',denyUnknown:true,fields:{
  "record": {shape: {kind: 'ref', resolve: () => ReconciliationRecordSerde.shape}},
  "stored": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => StoredIndexRowV1Serde.shape}}}
}}}
]});

export interface StoredIndexRowV1 {
  readonly "inputSha256": string;
  readonly "datasetVersion": bigint;
  readonly "vectorNormBits": number;
}

export const StoredIndexRowV1Serde: Serde<StoredIndexRowV1> = defineSerde<StoredIndexRowV1>({kind:'struct',denyUnknown:true,fields:{
  "inputSha256": {shape: {kind: 'string'}},
  "datasetVersion": {shape: {kind: 'u64'}},
  "vectorNormBits": {shape: {kind: 'u32'}}
}});

export type IndexDecisionV1 =
  {readonly "kind": "flag"; readonly "value": boolean}
  | {readonly "kind": "validated"}
  | {readonly "kind": "rejected"; readonly "message": string}
  | {readonly "kind": "reuseJob"; readonly "summary": EmbeddingJobSummary; readonly "should_start": boolean}
  | {readonly "kind": "queueJob"}
  | {readonly "kind": "reconcile"; readonly "action": ReconcileActionV1};

export const IndexDecisionV1Serde: Serde<IndexDecisionV1> = defineSerde<IndexDecisionV1>({kind:'enum',tag:"kind",variants:[
{name:"flag",shape:{kind:'struct',denyUnknown:true,fields:{
  "value": {shape: {kind: 'bool'}}
}}},
{name:"validated",shape:{kind:'unit'},unit:true},
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "message": {shape: {kind: 'string'}}
}}},
{name:"reuseJob",shape:{kind:'struct',denyUnknown:true,fields:{
  "summary": {shape: {kind: 'ref', resolve: () => EmbeddingJobSummarySerde.shape}},
  "should_start": {shape: {kind: 'bool'}}
}}},
{name:"queueJob",shape:{kind:'unit'},unit:true},
{name:"reconcile",shape:{kind:'struct',denyUnknown:true,fields:{
  "action": {shape: {kind: 'ref', resolve: () => ReconcileActionV1Serde.shape}}
}}}
]});

export type ReconcileActionV1 =
  {readonly "kind": "keep"}
  | {readonly "kind": "complete"; readonly "dataset_version": bigint; readonly "vector_norm_bits": number}
  | {readonly "kind": "replace"}
  | {readonly "kind": "missing"; readonly "count_repaired": boolean};

export const ReconcileActionV1Serde: Serde<ReconcileActionV1> = defineSerde<ReconcileActionV1>({kind:'enum',tag:"kind",variants:[
{name:"keep",shape:{kind:'unit'},unit:true},
{name:"complete",shape:{kind:'struct',denyUnknown:true,fields:{
  "dataset_version": {shape: {kind: 'u64'}},
  "vector_norm_bits": {shape: {kind: 'u32'}}
}}},
{name:"replace",shape:{kind:'unit'},unit:true},
{name:"missing",shape:{kind:'struct',denyUnknown:true,fields:{
  "count_repaired": {shape: {kind: 'bool'}}
}}}
]});

export interface IndexWireInputV1 {
  readonly "cborBase64": string;
}

export const IndexWireInputV1Serde: Serde<IndexWireInputV1> = defineSerde<IndexWireInputV1>({kind:'struct',denyUnknown:true,fields:{
  "cborBase64": {shape: {kind: 'string'}}
}});

export interface IndexWireOutcomeV1 {
  readonly "input": IndexWireInputV1;
  readonly "decisionCborBase64": string;
}

export const IndexWireOutcomeV1Serde: Serde<IndexWireOutcomeV1> = defineSerde<IndexWireOutcomeV1>({kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => IndexWireInputV1Serde.shape}},
  "decisionCborBase64": {shape: {kind: 'string'}}
}});


/** Original IndexDecisionV1::matches_input. */
export function indexDecisionMatchesInput(decision:IndexDecisionV1,input:IndexInputV1):boolean{
 if(['status','activate','repairState'].includes(input.stage)&&decision.kind==='flag')return true;
 if(input.stage==='retry'&&decision.kind==='queueJob')return true;
 if(input.stage==='retry'&&decision.kind==='reuseJob')return rustEqual(input.latest,decision.summary)&&decision.should_start===(decision.summary.status==='queued');
 if((input.stage==='running'||input.stage==='ready')&&decision.kind==='validated')return input.changed===1n;
 if(input.stage==='space'&&decision.kind==='validated')return input.exists;
 if(['running','ready','space'].includes(input.stage)&&decision.kind==='rejected')return true;
 if(input.stage==='reconcileRecord'&&decision.kind==='reconcile'){
  const action=decision.action;if(action.kind!=='complete')return true;const stored=input.stored;
  return stored!==null&&stored.inputSha256===input.record.inputSha256&&stored.datasetVersion===action.dataset_version&&stored.vectorNormBits===action.vector_norm_bits;
 }return false;
}
