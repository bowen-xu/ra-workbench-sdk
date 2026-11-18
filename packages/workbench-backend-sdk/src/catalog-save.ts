/** Migrated from packages/workbench-native-sdk/src/catalog_save.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";
import {type CatalogCreator, CatalogCreatorSerde} from "./catalog.js";

export const CAPABILITY_ID = "literature.catalog-save";

export const CAPABILITY_VERSION = 1;

export interface CatalogDraft {
  readonly "id": (string | null);
  readonly "itemType": string;
  readonly "title": string;
  readonly "abstractText": string;
  readonly "issuedYear": (number | null);
  readonly "containerTitle": string;
  readonly "conferenceName": string;
  readonly "proceedingsTitle": string;
  readonly "place": string;
  readonly "volume": string;
  readonly "issue": string;
  readonly "pages": string;
  readonly "doi": string;
  readonly "url": string;
  readonly "language": string;
  readonly "bibtexKey": string;
  readonly "rawBibtex": (string | null);
  readonly "creators": readonly (CatalogCreator)[];
  readonly "tags": readonly (string)[];
  readonly "sourceKind": (string | null);
}

export const CatalogDraftSerde: Serde<CatalogDraft> = defineSerde<CatalogDraft>({kind:'struct',denyUnknown:false,fields:{
  "id": {shape: {kind: 'option', item: {kind: 'string'}}},
  "itemType": {shape: {kind: 'string'}},
  "title": {shape: {kind: 'string'}},
  "abstractText": {shape: {kind: 'string'}, default: ''},
  "issuedYear": {shape: {kind: 'option', item: {kind: 'i32'}}},
  "containerTitle": {shape: {kind: 'string'}, default: ''},
  "conferenceName": {shape: {kind: 'string'}, default: ''},
  "proceedingsTitle": {shape: {kind: 'string'}, default: ''},
  "place": {shape: {kind: 'string'}, default: ''},
  "volume": {shape: {kind: 'string'}, default: ''},
  "issue": {shape: {kind: 'string'}, default: ''},
  "pages": {shape: {kind: 'string'}, default: ''},
  "doi": {shape: {kind: 'string'}, default: ''},
  "url": {shape: {kind: 'string'}, default: ''},
  "language": {shape: {kind: 'string'}, default: ''},
  "bibtexKey": {shape: {kind: 'string'}, default: ''},
  "rawBibtex": {shape: {kind: 'option', item: {kind: 'string'}}},
  "creators": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => CatalogCreatorSerde.shape}}, default: []},
  "tags": {shape: {kind: 'array', item: {kind: 'string'}}, default: []},
  "sourceKind": {shape: {kind: 'option', item: {kind: 'string'}}}
}});

export interface PreparedDoi {
  readonly "display": string;
  readonly "normalized": string;
}

export const PreparedDoiSerde: Serde<PreparedDoi> = defineSerde<PreparedDoi>({kind:'struct',denyUnknown:true,fields:{
  "display": {shape: {kind: 'string'}},
  "normalized": {shape: {kind: 'string'}}
}});

export interface CatalogSaveInput {
  readonly "draft": CatalogDraft;
  readonly "doi": PreparedDoi;
}

export const CatalogSaveInputSerde: Serde<CatalogSaveInput> = defineSerde<CatalogSaveInput>({kind:'struct',denyUnknown:true,fields:{
  "draft": {shape: {kind: 'ref', resolve: () => CatalogDraftSerde.shape}},
  "doi": {shape: {kind: 'ref', resolve: () => PreparedDoiSerde.shape}}
}});

export interface CatalogSaveItem {
  readonly "id": (string | null);
  readonly "itemType": string;
  readonly "title": string;
  readonly "abstractText": string;
  readonly "issuedYear": (number | null);
  readonly "containerTitle": string;
  readonly "conferenceName": string;
  readonly "proceedingsTitle": string;
  readonly "place": string;
  readonly "volume": string;
  readonly "issue": string;
  readonly "pages": string;
  readonly "url": string;
  readonly "language": string;
  readonly "bibtexKey": string;
  readonly "rawBibtex": (string | null);
}

export const CatalogSaveItemSerde: Serde<CatalogSaveItem> = defineSerde<CatalogSaveItem>({kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'option', item: {kind: 'string'}}},
  "itemType": {shape: {kind: 'string'}},
  "title": {shape: {kind: 'string'}},
  "abstractText": {shape: {kind: 'string'}},
  "issuedYear": {shape: {kind: 'option', item: {kind: 'i32'}}},
  "containerTitle": {shape: {kind: 'string'}},
  "conferenceName": {shape: {kind: 'string'}},
  "proceedingsTitle": {shape: {kind: 'string'}},
  "place": {shape: {kind: 'string'}},
  "volume": {shape: {kind: 'string'}},
  "issue": {shape: {kind: 'string'}},
  "pages": {shape: {kind: 'string'}},
  "url": {shape: {kind: 'string'}},
  "language": {shape: {kind: 'string'}},
  "bibtexKey": {shape: {kind: 'string'}},
  "rawBibtex": {shape: {kind: 'option', item: {kind: 'string'}}}
}});

export interface CatalogSaveProvenance {
  readonly "fields": readonly (string)[];
  readonly "sourceKind": string;
  readonly "confirmedByUser": boolean;
}

export const CatalogSaveProvenanceSerde: Serde<CatalogSaveProvenance> = defineSerde<CatalogSaveProvenance>({kind:'struct',denyUnknown:true,fields:{
  "fields": {shape: {kind: 'array', item: {kind: 'string'}}},
  "sourceKind": {shape: {kind: 'string'}},
  "confirmedByUser": {shape: {kind: 'bool'}}
}});

export interface CatalogDuplicatePolicy {
  readonly "normalizedTitle": string;
  readonly "doiReason": string;
  readonly "doiConfidence": number;
  readonly "titleReason": string;
  readonly "titleConfidence": number;
}

export const CatalogDuplicatePolicySerde: Serde<CatalogDuplicatePolicy> = defineSerde<CatalogDuplicatePolicy>({kind:'struct',denyUnknown:true,fields:{
  "normalizedTitle": {shape: {kind: 'string'}},
  "doiReason": {shape: {kind: 'string'}},
  "doiConfidence": {shape: {kind: 'f64'}},
  "titleReason": {shape: {kind: 'string'}},
  "titleConfidence": {shape: {kind: 'f64'}}
}});

export interface CatalogSavePlan {
  readonly "item": CatalogSaveItem;
  readonly "creators": readonly (CatalogCreator)[];
  readonly "doi": (PreparedDoi | null);
  readonly "tags": readonly (string)[];
  readonly "provenance": CatalogSaveProvenance;
  readonly "duplicates": CatalogDuplicatePolicy;
}

export const CatalogSavePlanSerde: Serde<CatalogSavePlan> = defineSerde<CatalogSavePlan>({kind:'struct',denyUnknown:true,fields:{
  "item": {shape: {kind: 'ref', resolve: () => CatalogSaveItemSerde.shape}},
  "creators": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => CatalogCreatorSerde.shape}}},
  "doi": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => PreparedDoiSerde.shape}}},
  "tags": {shape: {kind: 'array', item: {kind: 'string'}}},
  "provenance": {shape: {kind: 'ref', resolve: () => CatalogSaveProvenanceSerde.shape}},
  "duplicates": {shape: {kind: 'ref', resolve: () => CatalogDuplicatePolicySerde.shape}}
}});

export type CatalogSaveRejection =
  {readonly "kind": "unsupportedType"; readonly "itemType": string}
  | {readonly "kind": "emptyTitle"};

export const CatalogSaveRejectionSerde: Serde<CatalogSaveRejection> = defineSerde<CatalogSaveRejection>({kind:'enum',tag:"kind",variants:[
{name:"unsupportedType",shape:{kind:'struct',denyUnknown:true,fields:{
  "itemType": {shape: {kind: 'string'}}
}}},
{name:"emptyTitle",shape:{kind:'struct',denyUnknown:true,fields:{}}}
]});

export type CatalogSaveOutcome =
  {readonly "kind": "planned"; readonly "plan": CatalogSavePlan}
  | {readonly "kind": "rejected"; readonly "reason": CatalogSaveRejection};

export const CatalogSaveOutcomeSerde: Serde<CatalogSaveOutcome> = defineSerde<CatalogSaveOutcome>({kind:'enum',tag:"kind",variants:[
{name:"planned",shape:{kind:'struct',denyUnknown:true,fields:{
  "plan": {shape: {kind: 'ref', resolve: () => CatalogSavePlanSerde.shape}}
}}},
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "reason": {shape: {kind: 'ref', resolve: () => CatalogSaveRejectionSerde.shape}}
}}}
]});
