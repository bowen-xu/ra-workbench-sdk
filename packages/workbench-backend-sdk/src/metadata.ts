/** Migrated from packages/workbench-native-sdk/src/metadata.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";
import {type CatalogCreator, CatalogCreatorSerde} from "./catalog.js";

export const CAPABILITY_ID = "literature.metadata";

export const CAPABILITY_VERSION = 1;

export interface MetadataFieldDiff {
  readonly "fieldName": string;
  readonly "currentValue": string;
  readonly "candidateValue": string;
  readonly "userConfirmed": boolean;
}

export const MetadataFieldDiffSerde: Serde<MetadataFieldDiff> = defineSerde<MetadataFieldDiff>({kind:'struct',denyUnknown:false,fields:{
  "fieldName": {shape: {kind: 'string'}},
  "currentValue": {shape: {kind: 'string'}},
  "candidateValue": {shape: {kind: 'string'}},
  "userConfirmed": {shape: {kind: 'bool'}}
}});

export type LiteratureMetadataPatch =
  {readonly "fieldName": "itemType"; readonly "value": string}
  | {readonly "fieldName": "title"; readonly "value": string}
  | {readonly "fieldName": "abstractText"; readonly "value": string}
  | {readonly "fieldName": "issuedYear"; readonly "value": (number | null)}
  | {readonly "fieldName": "containerTitle"; readonly "value": string}
  | {readonly "fieldName": "conferenceName"; readonly "value": string}
  | {readonly "fieldName": "proceedingsTitle"; readonly "value": string}
  | {readonly "fieldName": "place"; readonly "value": string}
  | {readonly "fieldName": "volume"; readonly "value": string}
  | {readonly "fieldName": "issue"; readonly "value": string}
  | {readonly "fieldName": "pages"; readonly "value": string}
  | {readonly "fieldName": "doi"; readonly "value": string}
  | {readonly "fieldName": "url"; readonly "value": string}
  | {readonly "fieldName": "language"; readonly "value": string}
  | {readonly "fieldName": "bibtexKey"; readonly "value": string}
  | {readonly "fieldName": "creators"; readonly "value": readonly (CatalogCreator)[]}
  | {readonly "fieldName": "tags"; readonly "value": readonly (string)[]};

export const LiteratureMetadataPatchSerde: Serde<LiteratureMetadataPatch> = defineSerde<LiteratureMetadataPatch>({kind:'enum',tag:"fieldName",content:"value",variants:[
{name:"itemType",shape:{kind: 'string'}},
{name:"title",shape:{kind: 'string'}},
{name:"abstractText",shape:{kind: 'string'}},
{name:"issuedYear",shape:{kind: 'option', item: {kind: 'i32'}}},
{name:"containerTitle",shape:{kind: 'string'}},
{name:"conferenceName",shape:{kind: 'string'}},
{name:"proceedingsTitle",shape:{kind: 'string'}},
{name:"place",shape:{kind: 'string'}},
{name:"volume",shape:{kind: 'string'}},
{name:"issue",shape:{kind: 'string'}},
{name:"pages",shape:{kind: 'string'}},
{name:"doi",shape:{kind: 'string'}},
{name:"url",shape:{kind: 'string'}},
{name:"language",shape:{kind: 'string'}},
{name:"bibtexKey",shape:{kind: 'string'}},
{name:"creators",shape:{kind: 'array', item: {kind: 'ref', resolve: () => CatalogCreatorSerde.shape}}},
{name:"tags",shape:{kind: 'array', item: {kind: 'string'}}}
]});

export type MetadataCandidateChoice =
  "candidate"
  | "current";

export const MetadataCandidateChoiceSerde: Serde<MetadataCandidateChoice> = defineSerde<MetadataCandidateChoice>({kind:'enum',variants:[
{name:"candidate",shape:{kind:'unit'},unit:true},
{name:"current",shape:{kind:'unit'},unit:true}
]});

export type MetadataCandidateTrust =
  "reviewable"
  | "trusted";

export const MetadataCandidateTrustSerde: Serde<MetadataCandidateTrust> = defineSerde<MetadataCandidateTrust>({kind:'enum',variants:[
{name:"reviewable",shape:{kind:'unit'},unit:true},
{name:"trusted",shape:{kind:'unit'},unit:true}
]});

export interface MetadataCandidateFieldDecision {
  readonly "fieldName": string;
  readonly "choice": MetadataCandidateChoice;
}

export const MetadataCandidateFieldDecisionSerde: Serde<MetadataCandidateFieldDecision> = defineSerde<MetadataCandidateFieldDecision>({kind:'struct',denyUnknown:false,fields:{
  "fieldName": {shape: {kind: 'string'}},
  "choice": {shape: {kind: 'ref', resolve: () => MetadataCandidateChoiceSerde.shape}}
}});

export * from "./metadata/inputs.js";
export * from "./metadata/plans.js";
