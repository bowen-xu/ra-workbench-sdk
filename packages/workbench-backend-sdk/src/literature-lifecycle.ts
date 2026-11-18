/** Migrated from packages/workbench-native-sdk/src/literature_lifecycle.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";

export const CAPABILITY_ID = "literature.lifecycle";

export const CAPABILITY_VERSION = 1;

export type LifecycleRequestV1 =
  {readonly "kind": "archive"; readonly "itemId": string}
  | {readonly "kind": "restore"; readonly "itemId": string}
  | {readonly "kind": "trash"; readonly "itemId": string}
  | {readonly "kind": "restoreTrash"; readonly "itemId": string}
  | {readonly "kind": "trashMany"; readonly "itemIds": readonly (string)[]}
  | {readonly "kind": "setProjects"; readonly "itemId": string; readonly "projectIds": readonly (string)[]};

export const LifecycleRequestV1Serde: Serde<LifecycleRequestV1> = defineSerde<LifecycleRequestV1>({kind:'enum',tag:"kind",variants:[
{name:"archive",shape:{kind:'struct',denyUnknown:true,fields:{
  "itemId": {shape: {kind: 'string'}}
}}},
{name:"restore",shape:{kind:'struct',denyUnknown:true,fields:{
  "itemId": {shape: {kind: 'string'}}
}}},
{name:"trash",shape:{kind:'struct',denyUnknown:true,fields:{
  "itemId": {shape: {kind: 'string'}}
}}},
{name:"restoreTrash",shape:{kind:'struct',denyUnknown:true,fields:{
  "itemId": {shape: {kind: 'string'}}
}}},
{name:"trashMany",shape:{kind:'struct',denyUnknown:true,fields:{
  "itemIds": {shape: {kind: 'array', item: {kind: 'string'}}}
}}},
{name:"setProjects",shape:{kind:'struct',denyUnknown:true,fields:{
  "itemId": {shape: {kind: 'string'}},
  "projectIds": {shape: {kind: 'array', item: {kind: 'string'}}}
}}}
]});

export type LifecycleRejectionCodeV1 =
  "not_found";

export const LifecycleRejectionCodeV1Serde: Serde<LifecycleRejectionCodeV1> = defineSerde<LifecycleRejectionCodeV1>({kind:'enum',variants:[
{name:"not_found",shape:{kind:'unit'},unit:true}
]});

export interface LifecycleRejectionV1 {
  readonly "code": LifecycleRejectionCodeV1;
  readonly "message": string;
}

export const LifecycleRejectionV1Serde: Serde<LifecycleRejectionV1> = defineSerde<LifecycleRejectionV1>({kind:'struct',denyUnknown:true,fields:{
  "code": {shape: {kind: 'ref', resolve: () => LifecycleRejectionCodeV1Serde.shape}},
  "message": {shape: {kind: 'string'}}
}});

export type LifecyclePreparationV1 =
  {readonly "status": "ready"; readonly "request": LifecycleRequestV1; readonly "trashItemIds": readonly (string)[]}
  | {readonly "status": "rejected"; readonly "error": LifecycleRejectionV1};

export const LifecyclePreparationV1Serde: Serde<LifecyclePreparationV1> = defineSerde<LifecyclePreparationV1>({kind:'enum',tag:"status",variants:[
{name:"ready",shape:{kind:'struct',denyUnknown:true,fields:{
  "request": {shape: {kind: 'ref', resolve: () => LifecycleRequestV1Serde.shape}},
  "trashItemIds": {shape: {kind: 'array', item: {kind: 'string'}}}
}}},
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "error": {shape: {kind: 'ref', resolve: () => LifecycleRejectionV1Serde.shape}}
}}}
]});


export function lifecycleRejectionCodeAsString(value: LifecycleRejectionCodeV1): string { return value; }

/** Original LifecycleRejectionCodeV1::as_str literal mapping. */
export function lifecycleRejectionCodeV1AsStr(value: LifecycleRejectionCodeV1): string {
  if (value === "not_found") return "not_found";
  throw new Error('invalid LifecycleRejectionCodeV1');
}
