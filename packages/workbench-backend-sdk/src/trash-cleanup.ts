/** Migrated from packages/workbench-native-sdk/src/trash_cleanup.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";

export const CAPABILITY_ID = "literature.trash-cleanup";

export const CAPABILITY_VERSION = 1;

export interface CleanupRelationV1 {
  readonly "id": string;
  readonly "child": string;
  readonly "parent": string;
}

export const CleanupRelationV1Serde: Serde<CleanupRelationV1> = defineSerde<CleanupRelationV1>({kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "child": {shape: {kind: 'string'}},
  "parent": {shape: {kind: 'string'}}
}});

export interface CleanupPlanV1 {
  readonly "softOwners": readonly (string)[];
  readonly "relations": readonly (CleanupRelationV1)[];
  readonly "deleteTables": readonly (string)[];
}

export const CleanupPlanV1Serde: Serde<CleanupPlanV1> = defineSerde<CleanupPlanV1>({kind:'struct',denyUnknown:true,fields:{
  "softOwners": {shape: {kind: 'array', item: {kind: 'string'}}},
  "relations": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => CleanupRelationV1Serde.shape}}},
  "deleteTables": {shape: {kind: 'array', item: {kind: 'string'}}}
}});

export type CleanupPlanRejectionCodeV1 =
  "plan_cycle";

export const CleanupPlanRejectionCodeV1Serde: Serde<CleanupPlanRejectionCodeV1> = defineSerde<CleanupPlanRejectionCodeV1>({kind:'enum',variants:[
{name:"plan_cycle",shape:{kind:'unit'},unit:true}
]});

export type TrashCleanupPreparationV1 =
  {readonly "status": "ready"; readonly "plan": CleanupPlanV1}
  | {readonly "status": "rejected"; readonly "code": CleanupPlanRejectionCodeV1};

export const TrashCleanupPreparationV1Serde: Serde<TrashCleanupPreparationV1> = defineSerde<TrashCleanupPreparationV1>({kind:'enum',tag:"status",variants:[
{name:"ready",shape:{kind:'struct',denyUnknown:true,fields:{
  "plan": {shape: {kind: 'ref', resolve: () => CleanupPlanV1Serde.shape}}
}}},
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "code": {shape: {kind: 'ref', resolve: () => CleanupPlanRejectionCodeV1Serde.shape}}
}}}
]});

/** Original CleanupPlanRejectionCodeV1::as_str literal mapping. */
export function cleanupPlanRejectionCodeV1AsStr(value: CleanupPlanRejectionCodeV1): string {
  if (value === "plan_cycle") return "LITERATURE_CLEANUP_PLAN_CYCLE";
  throw new Error('invalid CleanupPlanRejectionCodeV1');
}
