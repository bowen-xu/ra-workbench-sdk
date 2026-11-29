/** Migrated from packages/workbench-native-sdk/src/writing_catalog_query.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";
import {type PageCatalogQuery, PageCatalogQuerySerde} from "./note-catalog-query.js";

/** Persisted versions shared by the Core projection and the writing host. */
export const NOTE_CATALOG_TEXT_VERSION = 'writing-note-text/v1';
export const NOTE_CATALOG_COLLATION_VERSION = 'duckdb-wasm-1.32.0/icu-66.1/zh-CN/kn-primary/hex-bytes/v1';
export const NOTE_CATALOG_TIME_VERSION = 'rfc3339-utc-ms-floor-v1';
import {type DataRows, DataRowsSerde} from "./data.js";

export interface CatalogPage {
  readonly "items": readonly (CatalogItem)[];
  readonly "revision": bigint;
  readonly "nextCursor": (string | null);
  readonly "pendingCount": bigint;
  readonly "errorCount": bigint;
  readonly "issues": readonly (CatalogIssue)[];
}

export const CatalogPageSerde: Serde<CatalogPage> = defineSerde<CatalogPage>({kind:'struct',denyUnknown:false,fields:{
  "items": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => CatalogItemSerde.shape}}},
  "revision": {shape: {kind: 'i64'}},
  "nextCursor": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true},
  "pendingCount": {shape: {kind: 'i64'}},
  "errorCount": {shape: {kind: 'i64'}},
  "issues": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => CatalogIssueSerde.shape}}}
}});

export interface CatalogIssue {
  readonly "manuscriptId": string;
  readonly "path": string;
  readonly "cause": string;
}

export const CatalogIssueSerde: Serde<CatalogIssue> = defineSerde<CatalogIssue>({kind:'struct',denyUnknown:false,fields:{
  "manuscriptId": {shape: {kind: 'string'}},
  "path": {shape: {kind: 'string'}},
  "cause": {shape: {kind: 'string'}}
}});

export interface CatalogItem {
  readonly "id": string;
  readonly "title": string;
  readonly "snippet": string;
  readonly "category": string;
  readonly "owner": CatalogOwner;
  readonly "updatedAt": string;
  readonly "status": string;
  readonly "isFavorite": boolean;
  readonly "target": CatalogTarget;
}

export const CatalogItemSerde: Serde<CatalogItem> = defineSerde<CatalogItem>({kind:'struct',denyUnknown:false,fields:{
  "id": {shape: {kind: 'string'}},
  "title": {shape: {kind: 'string'}},
  "snippet": {shape: {kind: 'string'}},
  "category": {shape: {kind: 'string'}},
  "owner": {shape: {kind: 'ref', resolve: () => CatalogOwnerSerde.shape}},
  "updatedAt": {shape: {kind: 'string'}},
  "status": {shape: {kind: 'string'}},
  "isFavorite": {shape: {kind: 'bool'}},
  "target": {shape: {kind: 'ref', resolve: () => CatalogTargetSerde.shape}}
}});

export interface CatalogOwner {
  readonly "kind": string;
  readonly "id": string;
  readonly "label": string;
}

export const CatalogOwnerSerde: Serde<CatalogOwner> = defineSerde<CatalogOwner>({kind:'struct',denyUnknown:false,fields:{
  "kind": {shape: {kind: 'string'}},
  "id": {shape: {kind: 'string'}},
  "label": {shape: {kind: 'string'}}
}});

export interface CatalogTarget {
  readonly "kind": string;
  readonly "manuscriptId": string;
  readonly "path": string;
}

export const CatalogTargetSerde: Serde<CatalogTarget> = defineSerde<CatalogTarget>({kind:'struct',denyUnknown:false,fields:{
  "kind": {shape: {kind: 'string'}},
  "manuscriptId": {shape: {kind: 'string'}},
  "path": {shape: {kind: 'string'}}
}});

export interface Cursor {
  readonly "schema": number;
  readonly "revision": bigint;
  readonly "scope": string;
  readonly "id": string;
}

export const CursorSerde: Serde<Cursor> = defineSerde<Cursor>({kind:'struct',denyUnknown:true,fields:{
  "schema": {shape: {kind: 'u8'}},
  "revision": {shape: {kind: 'i64'}},
  "scope": {shape: {kind: 'string'}},
  "id": {shape: {kind: 'string'}}
}});

export type QueryOrder =
  "title-up"
  | "title-down"
  | "source-up"
  | "source-down"
  | "category"
  | "time-up"
  | "time-down";

export const QueryOrderSerde: Serde<QueryOrder> = defineSerde<QueryOrder>({kind:'enum',variants:[
{name:"title-up",shape:{kind:'unit'},unit:true},
{name:"title-down",shape:{kind:'unit'},unit:true},
{name:"source-up",shape:{kind:'unit'},unit:true},
{name:"source-down",shape:{kind:'unit'},unit:true},
{name:"category",shape:{kind:'unit'},unit:true},
{name:"time-up",shape:{kind:'unit'},unit:true},
{name:"time-down",shape:{kind:'unit'},unit:true}
]});

export type QueryProblem =
  {readonly "kind": "invalidInput"; readonly "cause": string}
  | {readonly "kind": "indexFailed"; readonly "cause": string}
  | {readonly "kind": "catalogChanged"; readonly "currentRevision": bigint};

export const QueryProblemSerde: Serde<QueryProblem> = defineSerde<QueryProblem>({kind:'enum',tag:"kind",variants:[
{name:"invalidInput",shape:{kind:'struct',denyUnknown:true,fields:{
  "cause": {shape: {kind: 'string'}}
}}},
{name:"indexFailed",shape:{kind:'struct',denyUnknown:true,fields:{
  "cause": {shape: {kind: 'string'}}
}}},
{name:"catalogChanged",shape:{kind:'struct',denyUnknown:true,fields:{
  "currentRevision": {shape: {kind: 'i64'}}
}}}
]});

export type QueryCursor =
  {readonly "kind": "absent"; }
  | {readonly "kind": "ready"; readonly "cursor": Cursor}
  | {readonly "kind": "rejected"; readonly "problem": QueryProblem};

export const QueryCursorSerde: Serde<QueryCursor> = defineSerde<QueryCursor>({kind:'enum',tag:"kind",variants:[
{name:"absent",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"ready",shape:{kind:'struct',denyUnknown:true,fields:{
  "cursor": {shape: {kind: 'ref', resolve: () => CursorSerde.shape}}
}}},
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "problem": {shape: {kind: 'ref', resolve: () => QueryProblemSerde.shape}}
}}}
]});

export interface QueryPlan {
  readonly "query": PageCatalogQuery;
  readonly "terms": readonly (QueryTerm)[];
  readonly "order": QueryOrder;
  readonly "scope": string;
  readonly "cursor": QueryCursor;
  readonly "includes": boolean;
  readonly "status": string;
  readonly "limit": bigint;
  readonly "versions": readonly [string, string, string];
}

export const QueryPlanSerde: Serde<QueryPlan> = defineSerde<QueryPlan>({kind:'struct',denyUnknown:true,fields:{
  "query": {shape: {kind: 'ref', resolve: () => PageCatalogQuerySerde.shape}},
  "terms": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => QueryTermSerde.shape}}},
  "order": {shape: {kind: 'ref', resolve: () => QueryOrderSerde.shape}},
  "scope": {shape: {kind: 'string'}},
  "cursor": {shape: {kind: 'ref', resolve: () => QueryCursorSerde.shape}},
  "includes": {shape: {kind: 'bool'}},
  "status": {shape: {kind: 'string'}},
  "limit": {shape: {kind: 'usize'}},
  "versions": {shape: {kind: 'tuple', items: [{kind: 'string'}, {kind: 'string'}, {kind: 'string'}]}}
}});

export interface QueryTerm {
  readonly "raw": string;
  readonly "parameter": string;
  readonly "scan": boolean;
}

export const QueryTermSerde: Serde<QueryTerm> = defineSerde<QueryTerm>({kind:'struct',denyUnknown:true,fields:{
  "raw": {shape: {kind: 'string'}},
  "parameter": {shape: {kind: 'string'}},
  "scan": {shape: {kind: 'bool'}}
}});

export type QueryRead =
  {readonly "stage": "cursorBoundary"; }
  | {readonly "stage": "excluded"; }
  | {readonly "stage": "versionMismatch"; readonly "versions": readonly [string, string, string]}
  | {readonly "stage": "timestampInvalid"; readonly "manuscriptId": string; readonly "path": string}
  | {readonly "stage": "cursorMissing"; }
  | {readonly "stage": "ready"; readonly "counts": DataRows; readonly "issues": DataRows; readonly "items": DataRows};

export const QueryReadSerde: Serde<QueryRead> = defineSerde<QueryRead>({kind:'enum',tag:"stage",variants:[
{name:"cursorBoundary",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"excluded",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"versionMismatch",shape:{kind:'struct',denyUnknown:true,fields:{
  "versions": {shape: {kind: 'tuple', items: [{kind: 'string'}, {kind: 'string'}, {kind: 'string'}]}}
}}},
{name:"timestampInvalid",shape:{kind:'struct',denyUnknown:true,fields:{
  "manuscriptId": {shape: {kind: 'string'}},
  "path": {shape: {kind: 'string'}}
}}},
{name:"cursorMissing",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"ready",shape:{kind:'struct',denyUnknown:true,fields:{
  "counts": {shape: {kind: 'ref', resolve: () => DataRowsSerde.shape}},
  "issues": {shape: {kind: 'ref', resolve: () => DataRowsSerde.shape}},
  "items": {shape: {kind: 'ref', resolve: () => DataRowsSerde.shape}}
}}}
]});

export interface QuerySnapshot {
  readonly "revision": bigint;
  readonly "read": QueryRead;
}

export const QuerySnapshotSerde: Serde<QuerySnapshot> = defineSerde<QuerySnapshot>({kind:'struct',denyUnknown:true,fields:{
  "revision": {shape: {kind: 'i64'}},
  "read": {shape: {kind: 'ref', resolve: () => QueryReadSerde.shape}}
}});

export type QueryInput =
  {readonly "phase": "prepare"; readonly "query": PageCatalogQuery}
  | {readonly "phase": "project"; readonly "plan": QueryPlan; readonly "snapshot": QuerySnapshot};

export const QueryInputSerde: Serde<QueryInput> = defineSerde<QueryInput>({kind:'enum',tag:"phase",variants:[
{name:"prepare",shape:{kind:'struct',denyUnknown:true,fields:{
  "query": {shape: {kind: 'ref', resolve: () => PageCatalogQuerySerde.shape}}
}}},
{name:"project",shape:{kind:'struct',denyUnknown:true,fields:{
  "plan": {shape: {kind: 'ref', resolve: () => QueryPlanSerde.shape}},
  "snapshot": {shape: {kind: 'ref', resolve: () => QuerySnapshotSerde.shape}}
}}}
]});

export type QueryDecision =
  {readonly "phase": "prepared"; readonly "plan": QueryPlan}
  | {readonly "phase": "page"; readonly "page": CatalogPage}
  | {readonly "phase": "rejected"; readonly "problem": QueryProblem};

export const QueryDecisionSerde: Serde<QueryDecision> = defineSerde<QueryDecision>({kind:'enum',tag:"phase",variants:[
{name:"prepared",shape:{kind:'struct',denyUnknown:true,fields:{
  "plan": {shape: {kind: 'ref', resolve: () => QueryPlanSerde.shape}}
}}},
{name:"page",shape:{kind:'struct',denyUnknown:true,fields:{
  "page": {shape: {kind: 'ref', resolve: () => CatalogPageSerde.shape}}
}}},
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "problem": {shape: {kind: 'ref', resolve: () => QueryProblemSerde.shape}}
}}}
]});

/** Original QueryOrder::asset_key literal mapping. */
export function queryOrderAssetKey(value: QueryOrder): string {
  if (value === "title-up") return "title-up";
  if (value === "title-down") return "title-down";
  if (value === "source-up") return "source-up";
  if (value === "source-down") return "source-down";
  if (value === "category") return "category";
  if (value === "time-up") return "time-up";
  if (value === "time-down") return "time-down";
  throw new Error('invalid QueryOrder');
}
