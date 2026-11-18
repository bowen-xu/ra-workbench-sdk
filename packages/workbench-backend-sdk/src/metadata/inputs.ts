/** Migrated from packages/workbench-native-sdk/src/metadata/inputs.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "../json-wire.js";
import type {SerdeResult, Serde, Shape} from "../serde.js";
import {defineSerde} from "../serde.js";
import {type LiteratureMetadataPatch, LiteratureMetadataPatchSerde} from "../metadata.js";
import {type PreparedDoi, PreparedDoiSerde} from "../catalog-save.js";
import {type CatalogDraft, CatalogDraftSerde} from "../catalog-save.js";
import {type CatalogItem, CatalogItemSerde} from "../catalog.js";
import {type MetadataCandidateFieldDecision, MetadataCandidateFieldDecisionSerde} from "../metadata.js";
import {type MetadataCandidateTrust, MetadataCandidateTrustSerde} from "../metadata.js";

export interface MetadataCandidateHeaderV1 {
  readonly "itemId": (string | null);
  readonly "sourceKind": string;
  readonly "sourceReference": (string | null);
  readonly "importResultId": (string | null);
}

export const MetadataCandidateHeaderV1Serde: Serde<MetadataCandidateHeaderV1> = defineSerde<MetadataCandidateHeaderV1>({kind:'struct',denyUnknown:true,fields:{
  "itemId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "sourceKind": {shape: {kind: 'string'}},
  "sourceReference": {shape: {kind: 'option', item: {kind: 'string'}}},
  "importResultId": {shape: {kind: 'option', item: {kind: 'string'}}}
}});

export interface MetadataUpdateInputV1 {
  readonly "itemId": string;
  readonly "patch": LiteratureMetadataPatch;
  readonly "doi": (PreparedDoi | null);
}

export const MetadataUpdateInputV1Serde: Serde<MetadataUpdateInputV1> = defineSerde<MetadataUpdateInputV1>({kind:'struct',denyUnknown:true,fields:{
  "itemId": {shape: {kind: 'string'}},
  "patch": {shape: {kind: 'ref', resolve: () => LiteratureMetadataPatchSerde.shape}},
  "doi": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => PreparedDoiSerde.shape}}}
}});

export interface MetadataConfirmInputV1 {
  readonly "itemId": string;
  readonly "fieldNames": readonly (string)[];
}

export const MetadataConfirmInputV1Serde: Serde<MetadataConfirmInputV1> = defineSerde<MetadataConfirmInputV1>({kind:'struct',denyUnknown:true,fields:{
  "itemId": {shape: {kind: 'string'}},
  "fieldNames": {shape: {kind: 'array', item: {kind: 'string'}}}
}});

export interface MetadataFullApplyInputV1 {
  readonly "candidateId": string;
  readonly "header": MetadataCandidateHeaderV1;
  readonly "candidate": CatalogDraft;
  readonly "candidateNormalizedDoi": string;
  readonly "draft": CatalogDraft;
  readonly "doi": PreparedDoi;
}

export const MetadataFullApplyInputV1Serde: Serde<MetadataFullApplyInputV1> = defineSerde<MetadataFullApplyInputV1>({kind:'struct',denyUnknown:true,fields:{
  "candidateId": {shape: {kind: 'string'}},
  "header": {shape: {kind: 'ref', resolve: () => MetadataCandidateHeaderV1Serde.shape}},
  "candidate": {shape: {kind: 'ref', resolve: () => CatalogDraftSerde.shape}},
  "candidateNormalizedDoi": {shape: {kind: 'string'}},
  "draft": {shape: {kind: 'ref', resolve: () => CatalogDraftSerde.shape}},
  "doi": {shape: {kind: 'ref', resolve: () => PreparedDoiSerde.shape}}
}});

export interface MetadataFieldsApplyInputV1 {
  readonly "candidateId": string;
  readonly "header": MetadataCandidateHeaderV1;
  readonly "candidate": CatalogDraft;
  readonly "current": CatalogItem;
  readonly "candidateDoi": PreparedDoi;
  readonly "currentNormalizedDoi": string;
  readonly "decisions": readonly (MetadataCandidateFieldDecision)[];
  readonly "candidateTrust": MetadataCandidateTrust;
}

export const MetadataFieldsApplyInputV1Serde: Serde<MetadataFieldsApplyInputV1> = defineSerde<MetadataFieldsApplyInputV1>({kind:'struct',denyUnknown:true,fields:{
  "candidateId": {shape: {kind: 'string'}},
  "header": {shape: {kind: 'ref', resolve: () => MetadataCandidateHeaderV1Serde.shape}},
  "candidate": {shape: {kind: 'ref', resolve: () => CatalogDraftSerde.shape}},
  "current": {shape: {kind: 'ref', resolve: () => CatalogItemSerde.shape}},
  "candidateDoi": {shape: {kind: 'ref', resolve: () => PreparedDoiSerde.shape}},
  "currentNormalizedDoi": {shape: {kind: 'string'}},
  "decisions": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => MetadataCandidateFieldDecisionSerde.shape}}},
  "candidateTrust": {shape: {kind: 'ref', resolve: () => MetadataCandidateTrustSerde.shape}}
}});

export interface MetadataRejectInputV1 {
  readonly "candidateId": string;
  readonly "importResultId": (string | null);
}

export const MetadataRejectInputV1Serde: Serde<MetadataRejectInputV1> = defineSerde<MetadataRejectInputV1>({kind:'struct',denyUnknown:true,fields:{
  "candidateId": {shape: {kind: 'string'}},
  "importResultId": {shape: {kind: 'option', item: {kind: 'string'}}}
}});

export type MetadataInputV1 =
  {readonly "kind": "update"; readonly "input": MetadataUpdateInputV1}
  | {readonly "kind": "confirm"; readonly "input": MetadataConfirmInputV1}
  | {readonly "kind": "fullApply"; readonly "input": MetadataFullApplyInputV1}
  | {readonly "kind": "fieldsApply"; readonly "input": MetadataFieldsApplyInputV1}
  | {readonly "kind": "reject"; readonly "input": MetadataRejectInputV1};

export const MetadataInputV1Serde: Serde<MetadataInputV1> = defineSerde<MetadataInputV1>({kind:'enum',tag:"kind",variants:[
{name:"update",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => MetadataUpdateInputV1Serde.shape}}
}}},
{name:"confirm",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => MetadataConfirmInputV1Serde.shape}}
}}},
{name:"fullApply",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => MetadataFullApplyInputV1Serde.shape}}
}}},
{name:"fieldsApply",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => MetadataFieldsApplyInputV1Serde.shape}}
}}},
{name:"reject",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => MetadataRejectInputV1Serde.shape}}
}}}
]});

export type MetadataRequestV1 =
  {readonly "kind": "update"; readonly "itemId": string; readonly "patch": LiteratureMetadataPatch}
  | {readonly "kind": "confirm"; readonly "itemId": string; readonly "fieldNames": readonly (string)[]}
  | {readonly "kind": "fullApply"; readonly "candidateId": string; readonly "draft": CatalogDraft}
  | {readonly "kind": "fieldsApply"; readonly "candidateId": string; readonly "decisions": readonly (MetadataCandidateFieldDecision)[]; readonly "candidateTrust": MetadataCandidateTrust}
  | {readonly "kind": "reject"; readonly "candidateId": string};

export const MetadataRequestV1Serde: Serde<MetadataRequestV1> = defineSerde<MetadataRequestV1>({kind:'enum',tag:"kind",variants:[
{name:"update",shape:{kind:'struct',denyUnknown:true,fields:{
  "itemId": {shape: {kind: 'string'}},
  "patch": {shape: {kind: 'ref', resolve: () => LiteratureMetadataPatchSerde.shape}}
}}},
{name:"confirm",shape:{kind:'struct',denyUnknown:true,fields:{
  "itemId": {shape: {kind: 'string'}},
  "fieldNames": {shape: {kind: 'array', item: {kind: 'string'}}}
}}},
{name:"fullApply",shape:{kind:'struct',denyUnknown:true,fields:{
  "candidateId": {shape: {kind: 'string'}},
  "draft": {shape: {kind: 'ref', resolve: () => CatalogDraftSerde.shape}}
}}},
{name:"fieldsApply",shape:{kind:'struct',denyUnknown:true,fields:{
  "candidateId": {shape: {kind: 'string'}},
  "decisions": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => MetadataCandidateFieldDecisionSerde.shape}}},
  "candidateTrust": {shape: {kind: 'ref', resolve: () => MetadataCandidateTrustSerde.shape}}
}}},
{name:"reject",shape:{kind:'struct',denyUnknown:true,fields:{
  "candidateId": {shape: {kind: 'string'}}
}}}
]});

export type MetadataResultV1 =
  {readonly "kind": "item"; readonly "item": CatalogItem}
  | {readonly "kind": "done"; };

export const MetadataResultV1Serde: Serde<MetadataResultV1> = defineSerde<MetadataResultV1>({kind:'enum',tag:"kind",variants:[
{name:"item",shape:{kind:'struct',denyUnknown:true,fields:{
  "item": {shape: {kind: 'ref', resolve: () => CatalogItemSerde.shape}}
}}},
{name:"done",shape:{kind:'struct',denyUnknown:true,fields:{

}}}
]});
