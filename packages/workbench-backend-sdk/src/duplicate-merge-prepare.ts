/** Migrated from packages/workbench-native-sdk/src/duplicate_merge_prepare.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";

export const CAPABILITY_ID = "literature.duplicate-merge";

export const CAPABILITY_VERSION = 1;

export interface MergePrepareInputV1 {
  readonly "candidateId": string;
  readonly "survivorItemId": string;
  readonly "leftItemId": string;
  readonly "rightItemId": string;
}

export const MergePrepareInputV1Serde: Serde<MergePrepareInputV1> = defineSerde<MergePrepareInputV1>({kind:'struct',denyUnknown:true,fields:{
  "candidateId": {shape: {kind: 'string'}},
  "survivorItemId": {shape: {kind: 'string'}},
  "leftItemId": {shape: {kind: 'string'}},
  "rightItemId": {shape: {kind: 'string'}}
}});

export type MergeRejectionV1 =
  "notFound";

export const MergeRejectionV1Serde: Serde<MergeRejectionV1> = defineSerde<MergeRejectionV1>({kind:'enum',variants:[
{name:"notFound",shape:{kind:'unit'},unit:true}
]});

export type MergePreparationV1 =
  {readonly "status": "ready"; readonly "input": MergePrepareInputV1; readonly "mergedItemId": string; readonly "operationState": string; readonly "createdReadingState": boolean}
  | {readonly "status": "rejected"; readonly "reason": MergeRejectionV1};

export const MergePreparationV1Serde: Serde<MergePreparationV1> = defineSerde<MergePreparationV1>({kind:'enum',tag:"status",variants:[
{name:"ready",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => MergePrepareInputV1Serde.shape}},
  "mergedItemId": {shape: {kind: 'string'}},
  "operationState": {shape: {kind: 'string'}},
  "createdReadingState": {shape: {kind: 'bool'}}
}}},
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "reason": {shape: {kind: 'ref', resolve: () => MergeRejectionV1Serde.shape}}
}}}
]});
