/** Migrated from packages/workbench-native-sdk/src/doi_metadata.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";
import {type CatalogDraft, CatalogDraftSerde} from "./catalog-save.js";
import {type MetadataFieldDiff, MetadataFieldDiffSerde} from "./metadata.js";
import {type CatalogItemRows, CatalogItemRowsSerde} from "./catalog.js";
import {type ImportFinishStatesV1, ImportFinishStatesV1Serde} from "./import-jobs.js";

export const CAPABILITY_ID = "literature.doi-preview";

export const CAPABILITY_VERSION = 1;

export interface DoiHttpBodyV1 {
  readonly "contentType": string;
  readonly "body": string;
  readonly "finalHttps": boolean;
}

export const DoiHttpBodyV1Serde: Serde<DoiHttpBodyV1> = defineSerde<DoiHttpBodyV1>({kind:'struct',denyUnknown:true,fields:{
  "contentType": {shape: {kind: 'string'}},
  "body": {shape: {kind: 'string'}},
  "finalHttps": {shape: {kind: 'bool'}}
}});

export type DoiHttpErrorV1 =
  {readonly "kind": "invalidResolver"; readonly "cause": string}
  | {readonly "kind": "client"; readonly "cause": string}
  | {readonly "kind": "send"; readonly "cause": string}
  | {readonly "kind": "notFound"; }
  | {readonly "kind": "status"; readonly "status": number; readonly "cause": string}
  | {readonly "kind": "tooLarge"; readonly "status": number}
  | {readonly "kind": "read"; readonly "status": number; readonly "cause": string}
  | {readonly "kind": "utf8"; readonly "status": number; readonly "cause": string};

export const DoiHttpErrorV1Serde: Serde<DoiHttpErrorV1> = defineSerde<DoiHttpErrorV1>({kind:'enum',tag:"kind",variants:[
{name:"invalidResolver",shape:{kind:'struct',denyUnknown:true,fields:{
  "cause": {shape: {kind: 'string'}}
}}},
{name:"client",shape:{kind:'struct',denyUnknown:true,fields:{
  "cause": {shape: {kind: 'string'}}
}}},
{name:"send",shape:{kind:'struct',denyUnknown:true,fields:{
  "cause": {shape: {kind: 'string'}}
}}},
{name:"notFound",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"status",shape:{kind:'struct',denyUnknown:true,fields:{
  "status": {shape: {kind: 'u16'}},
  "cause": {shape: {kind: 'string'}}
}}},
{name:"tooLarge",shape:{kind:'struct',denyUnknown:true,fields:{
  "status": {shape: {kind: 'u16'}}
}}},
{name:"read",shape:{kind:'struct',denyUnknown:true,fields:{
  "status": {shape: {kind: 'u16'}},
  "cause": {shape: {kind: 'string'}}
}}},
{name:"utf8",shape:{kind:'struct',denyUnknown:true,fields:{
  "status": {shape: {kind: 'u16'}},
  "cause": {shape: {kind: 'string'}}
}}}
]});

export interface MetadataPreviewV1 {
  readonly "id": string;
  readonly "importJobId": string;
  readonly "itemId": (string | null);
  readonly "sourceKind": string;
  readonly "sourceReference": string;
  readonly "draft": CatalogDraft;
  readonly "diffs": readonly (MetadataFieldDiff)[];
  readonly "warnings": readonly (string)[];
}

export const MetadataPreviewV1Serde: Serde<MetadataPreviewV1> = defineSerde<MetadataPreviewV1>({kind:'struct',denyUnknown:false,fields:{
  "id": {shape: {kind: 'string'}},
  "importJobId": {shape: {kind: 'string'}},
  "itemId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "sourceKind": {shape: {kind: 'string'}},
  "sourceReference": {shape: {kind: 'string'}},
  "draft": {shape: {kind: 'ref', resolve: () => CatalogDraftSerde.shape}},
  "diffs": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => MetadataFieldDiffSerde.shape}}},
  "warnings": {shape: {kind: 'array', item: {kind: 'string'}}, skipEmpty: true, default: []}
}});

export interface DoiTranslationV1 {
  readonly "draft": CatalogDraft;
  readonly "rawPayload": string;
  readonly "sourceKind": string;
  readonly "warnings": readonly (string)[];
}

export const DoiTranslationV1Serde: Serde<DoiTranslationV1> = defineSerde<DoiTranslationV1>({kind:'struct',denyUnknown:true,fields:{
  "draft": {shape: {kind: 'ref', resolve: () => CatalogDraftSerde.shape}},
  "rawPayload": {shape: {kind: 'string'}},
  "sourceKind": {shape: {kind: 'string'}},
  "warnings": {shape: {kind: 'array', item: {kind: 'string'}}}
}});

export type DoiPreviewInputV1 =
  {readonly "kind": "start"; readonly "rawInput": string; readonly "normalizedDoi": (string | null)}
  | {readonly "kind": "translate"; readonly "normalizedDoi": string; readonly "resolver": SerdeResult<DoiHttpBodyV1, DoiHttpErrorV1>; readonly "publisher": (SerdeResult<DoiHttpBodyV1, DoiHttpErrorV1> | null)}
  | {readonly "kind": "candidate"; readonly "id": string; readonly "importJobId": string; readonly "itemId": (string | null); readonly "normalizedDoi": string; readonly "translation": DoiTranslationV1; readonly "current": (CatalogItemRows | null); readonly "currentNormalizedDoi": string};

export const DoiPreviewInputV1Serde: Serde<DoiPreviewInputV1> = defineSerde<DoiPreviewInputV1>({kind:'enum',tag:"kind",variants:[
{name:"start",shape:{kind:'struct',denyUnknown:true,fields:{
  "rawInput": {shape: {kind: 'string'}},
  "normalizedDoi": {shape: {kind: 'option', item: {kind: 'string'}}}
}}},
{name:"translate",shape:{kind:'struct',denyUnknown:true,fields:{
  "normalizedDoi": {shape: {kind: 'string'}},
  "resolver": {shape: {kind:'enum',variants:[{name:'Ok',shape:{kind: 'ref', resolve: () => DoiHttpBodyV1Serde.shape}},{name:'Err',shape:{kind: 'ref', resolve: () => DoiHttpErrorV1Serde.shape}}]}},
  "publisher": {shape: {kind: 'option', item: {kind:'enum',variants:[{name:'Ok',shape:{kind: 'ref', resolve: () => DoiHttpBodyV1Serde.shape}},{name:'Err',shape:{kind: 'ref', resolve: () => DoiHttpErrorV1Serde.shape}}]}}}
}}},
{name:"candidate",shape:{kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "importJobId": {shape: {kind: 'string'}},
  "itemId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "normalizedDoi": {shape: {kind: 'string'}},
  "translation": {shape: {kind: 'ref', resolve: () => DoiTranslationV1Serde.shape}},
  "current": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => CatalogItemRowsSerde.shape}}},
  "currentNormalizedDoi": {shape: {kind: 'string'}}
}}}
]});

export type DoiPreviewOutcomeV1 =
  {readonly "status": "started"; readonly "normalizedDoi": string; readonly "sourceKind": string; readonly "finishStates": ImportFinishStatesV1; readonly "resolverAccept": string; readonly "publisherAccept": string; readonly "resolverLimit": bigint; readonly "publisherLimit": bigint}
  | {readonly "status": "needsPublisher"; }
  | {readonly "status": "translated"; readonly "translation": DoiTranslationV1}
  | {readonly "status": "candidate"; readonly "preview": MetadataPreviewV1; readonly "rawPayload": string}
  | {readonly "status": "rejected"; readonly "code": string; readonly "message": string};

export const DoiPreviewOutcomeV1Serde: Serde<DoiPreviewOutcomeV1> = defineSerde<DoiPreviewOutcomeV1>({kind:'enum',tag:"status",variants:[
{name:"started",shape:{kind:'struct',denyUnknown:true,fields:{
  "normalizedDoi": {shape: {kind: 'string'}},
  "sourceKind": {shape: {kind: 'string'}},
  "finishStates": {shape: {kind: 'ref', resolve: () => ImportFinishStatesV1Serde.shape}},
  "resolverAccept": {shape: {kind: 'string'}},
  "publisherAccept": {shape: {kind: 'string'}},
  "resolverLimit": {shape: {kind: 'usize'}},
  "publisherLimit": {shape: {kind: 'usize'}}
}}},
{name:"needsPublisher",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"translated",shape:{kind:'struct',denyUnknown:true,fields:{
  "translation": {shape: {kind: 'ref', resolve: () => DoiTranslationV1Serde.shape}}
}}},
{name:"candidate",shape:{kind:'struct',denyUnknown:true,fields:{
  "preview": {shape: {kind: 'ref', resolve: () => MetadataPreviewV1Serde.shape}},
  "rawPayload": {shape: {kind: 'string'}}
}}},
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "code": {shape: {kind: 'string'}},
  "message": {shape: {kind: 'string'}}
}}}
]});
