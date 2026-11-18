/** Migrated from packages/workbench-native-sdk/src/metadata/plans.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "../json-wire.js";
import type {SerdeResult, Serde, Shape} from "../serde.js";
import {defineSerde} from "../serde.js";
import {type LiteratureMetadataPatch, LiteratureMetadataPatchSerde} from "../metadata.js";
import {type PreparedDoi, PreparedDoiSerde} from "../catalog-save.js";
import {type MetadataUpdateInputV1, MetadataUpdateInputV1Serde} from "./inputs.js";
import {type MetadataConfirmInputV1, MetadataConfirmInputV1Serde} from "./inputs.js";
import {type MetadataFullApplyInputV1, MetadataFullApplyInputV1Serde} from "./inputs.js";
import {type CatalogSaveOutcome, CatalogSaveOutcomeSerde} from "../catalog-save.js";
import {type MetadataFieldsApplyInputV1, MetadataFieldsApplyInputV1Serde} from "./inputs.js";
import {type MetadataRejectInputV1, MetadataRejectInputV1Serde} from "./inputs.js";

export type MetadataRejectionV1 =
  {readonly "kind": "unsupportedType"; readonly "itemType": string}
  | {readonly "kind": "emptyTitle"; }
  | {readonly "kind": "invalidFields"; readonly "reason": string}
  | {readonly "kind": "notFound"; };

export const MetadataRejectionV1Serde: Serde<MetadataRejectionV1> = defineSerde<MetadataRejectionV1>({kind:'enum',tag:"kind",variants:[
{name:"unsupportedType",shape:{kind:'struct',denyUnknown:true,fields:{
  "itemType": {shape: {kind: 'string'}}
}}},
{name:"emptyTitle",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"invalidFields",shape:{kind:'struct',denyUnknown:true,fields:{
  "reason": {shape: {kind: 'string'}}
}}},
{name:"notFound",shape:{kind:'struct',denyUnknown:true,fields:{

}}}
]});

export type DeferredMetadataPatchV1 =
  {readonly "status": "ready"; readonly "patch": LiteratureMetadataPatch; readonly "doi": (PreparedDoi | null)}
  | {readonly "status": "rejected"; readonly "error": MetadataRejectionV1};

export const DeferredMetadataPatchV1Serde: Serde<DeferredMetadataPatchV1> = defineSerde<DeferredMetadataPatchV1>({kind:'enum',tag:"status",variants:[
{name:"ready",shape:{kind:'struct',denyUnknown:true,fields:{
  "patch": {shape: {kind: 'ref', resolve: () => LiteratureMetadataPatchSerde.shape}},
  "doi": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => PreparedDoiSerde.shape}}}
}}},
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "error": {shape: {kind: 'ref', resolve: () => MetadataRejectionV1Serde.shape}}
}}}
]});

export interface MetadataProvenanceV1 {
  readonly "sourceKind": string;
  readonly "sourceReference": (string | null);
  readonly "confirmedByUser": boolean;
}

export const MetadataProvenanceV1Serde: Serde<MetadataProvenanceV1> = defineSerde<MetadataProvenanceV1>({kind:'struct',denyUnknown:true,fields:{
  "sourceKind": {shape: {kind: 'string'}},
  "sourceReference": {shape: {kind: 'option', item: {kind: 'string'}}},
  "confirmedByUser": {shape: {kind: 'bool'}}
}});

export interface MetadataUpdateSourcesV1 {
  readonly "unconfirmed": MetadataProvenanceV1;
  readonly "otherwise": MetadataProvenanceV1;
}

export const MetadataUpdateSourcesV1Serde: Serde<MetadataUpdateSourcesV1> = defineSerde<MetadataUpdateSourcesV1>({kind:'struct',denyUnknown:true,fields:{
  "unconfirmed": {shape: {kind: 'ref', resolve: () => MetadataProvenanceV1Serde.shape}},
  "otherwise": {shape: {kind: 'ref', resolve: () => MetadataProvenanceV1Serde.shape}}
}});

export type MetadataTitleRuleV1 =
  "unicodeLowercase";

export const MetadataTitleRuleV1Serde: Serde<MetadataTitleRuleV1> = defineSerde<MetadataTitleRuleV1>({kind:'enum',variants:[
{name:"unicodeLowercase",shape:{kind:'unit'},unit:true}
]});

export interface MetadataDerivationPolicyV1 {
  readonly "titleRule": MetadataTitleRuleV1;
  readonly "doiReason": string;
  readonly "doiConfidence": number;
  readonly "titleReason": string;
  readonly "titleConfidence": number;
}

export const MetadataDerivationPolicyV1Serde: Serde<MetadataDerivationPolicyV1> = defineSerde<MetadataDerivationPolicyV1>({kind:'struct',denyUnknown:true,fields:{
  "titleRule": {shape: {kind: 'ref', resolve: () => MetadataTitleRuleV1Serde.shape}},
  "doiReason": {shape: {kind: 'string'}},
  "doiConfidence": {shape: {kind: 'f64'}},
  "titleReason": {shape: {kind: 'string'}},
  "titleConfidence": {shape: {kind: 'f64'}}
}});

export interface MetadataUpdatePlanV1 {
  readonly "input": MetadataUpdateInputV1;
  readonly "fieldName": string;
  readonly "patch": DeferredMetadataPatchV1;
  readonly "sources": MetadataUpdateSourcesV1;
  readonly "derivation": MetadataDerivationPolicyV1;
}

export const MetadataUpdatePlanV1Serde: Serde<MetadataUpdatePlanV1> = defineSerde<MetadataUpdatePlanV1>({kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => MetadataUpdateInputV1Serde.shape}},
  "fieldName": {shape: {kind: 'string'}},
  "patch": {shape: {kind: 'ref', resolve: () => DeferredMetadataPatchV1Serde.shape}},
  "sources": {shape: {kind: 'ref', resolve: () => MetadataUpdateSourcesV1Serde.shape}},
  "derivation": {shape: {kind: 'ref', resolve: () => MetadataDerivationPolicyV1Serde.shape}}
}});

export interface MetadataConfirmFieldV1 {
  readonly "fieldName": string;
  readonly "missingProvenance": MetadataRejectionV1;
}

export const MetadataConfirmFieldV1Serde: Serde<MetadataConfirmFieldV1> = defineSerde<MetadataConfirmFieldV1>({kind:'struct',denyUnknown:true,fields:{
  "fieldName": {shape: {kind: 'string'}},
  "missingProvenance": {shape: {kind: 'ref', resolve: () => MetadataRejectionV1Serde.shape}}
}});

export type MetadataConfirmOutcomeV1 =
  {readonly "status": "ready"; readonly "input": MetadataConfirmInputV1; readonly "fields": readonly (MetadataConfirmFieldV1)[]}
  | {readonly "status": "rejected"; readonly "input": MetadataConfirmInputV1; readonly "error": MetadataRejectionV1};

export const MetadataConfirmOutcomeV1Serde: Serde<MetadataConfirmOutcomeV1> = defineSerde<MetadataConfirmOutcomeV1>({kind:'enum',tag:"status",variants:[
{name:"ready",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => MetadataConfirmInputV1Serde.shape}},
  "fields": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => MetadataConfirmFieldV1Serde.shape}}}
}}},
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => MetadataConfirmInputV1Serde.shape}},
  "error": {shape: {kind: 'ref', resolve: () => MetadataRejectionV1Serde.shape}}
}}}
]});

export interface MetadataFieldSourceV1 {
  readonly "fieldName": string;
  readonly "provenance": MetadataProvenanceV1;
}

export const MetadataFieldSourceV1Serde: Serde<MetadataFieldSourceV1> = defineSerde<MetadataFieldSourceV1>({kind:'struct',denyUnknown:true,fields:{
  "fieldName": {shape: {kind: 'string'}},
  "provenance": {shape: {kind: 'ref', resolve: () => MetadataProvenanceV1Serde.shape}}
}});

export interface MetadataFullApplyPlanV1 {
  readonly "input": MetadataFullApplyInputV1;
  readonly "save": CatalogSaveOutcome;
  readonly "fieldSources": readonly (MetadataFieldSourceV1)[];
}

export const MetadataFullApplyPlanV1Serde: Serde<MetadataFullApplyPlanV1> = defineSerde<MetadataFullApplyPlanV1>({kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => MetadataFullApplyInputV1Serde.shape}},
  "save": {shape: {kind: 'ref', resolve: () => CatalogSaveOutcomeSerde.shape}},
  "fieldSources": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => MetadataFieldSourceV1Serde.shape}}}
}});

export type MetadataPreparedDecisionV1 =
  {readonly "choice": "candidate"; readonly "fieldName": string; readonly "patch": DeferredMetadataPatchV1; readonly "provenance": MetadataProvenanceV1}
  | {readonly "choice": "current"; readonly "fieldName": string; readonly "onMissing": MetadataProvenanceV1};

export const MetadataPreparedDecisionV1Serde: Serde<MetadataPreparedDecisionV1> = defineSerde<MetadataPreparedDecisionV1>({kind:'enum',tag:"choice",variants:[
{name:"candidate",shape:{kind:'struct',denyUnknown:true,fields:{
  "fieldName": {shape: {kind: 'string'}},
  "patch": {shape: {kind: 'ref', resolve: () => DeferredMetadataPatchV1Serde.shape}},
  "provenance": {shape: {kind: 'ref', resolve: () => MetadataProvenanceV1Serde.shape}}
}}},
{name:"current",shape:{kind:'struct',denyUnknown:true,fields:{
  "fieldName": {shape: {kind: 'string'}},
  "onMissing": {shape: {kind: 'ref', resolve: () => MetadataProvenanceV1Serde.shape}}
}}}
]});

export type MetadataFieldsApplyOutcomeV1 =
  {readonly "status": "ready"; readonly "input": MetadataFieldsApplyInputV1; readonly "decisions": readonly (MetadataPreparedDecisionV1)[]; readonly "derivation": MetadataDerivationPolicyV1}
  | {readonly "status": "rejected"; readonly "input": MetadataFieldsApplyInputV1; readonly "error": MetadataRejectionV1};

export const MetadataFieldsApplyOutcomeV1Serde: Serde<MetadataFieldsApplyOutcomeV1> = defineSerde<MetadataFieldsApplyOutcomeV1>({kind:'enum',tag:"status",variants:[
{name:"ready",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => MetadataFieldsApplyInputV1Serde.shape}},
  "decisions": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => MetadataPreparedDecisionV1Serde.shape}}},
  "derivation": {shape: {kind: 'ref', resolve: () => MetadataDerivationPolicyV1Serde.shape}}
}}},
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => MetadataFieldsApplyInputV1Serde.shape}},
  "error": {shape: {kind: 'ref', resolve: () => MetadataRejectionV1Serde.shape}}
}}}
]});

export interface MetadataRejectPlanV1 {
  readonly "input": MetadataRejectInputV1;
  readonly "zeroAffected": MetadataRejectionV1;
}

export const MetadataRejectPlanV1Serde: Serde<MetadataRejectPlanV1> = defineSerde<MetadataRejectPlanV1>({kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => MetadataRejectInputV1Serde.shape}},
  "zeroAffected": {shape: {kind: 'ref', resolve: () => MetadataRejectionV1Serde.shape}}
}});

export type MetadataPreparationV1 =
  {readonly "kind": "update"; readonly "plan": MetadataUpdatePlanV1}
  | {readonly "kind": "confirm"; readonly "outcome": MetadataConfirmOutcomeV1}
  | {readonly "kind": "fullApply"; readonly "plan": MetadataFullApplyPlanV1}
  | {readonly "kind": "fieldsApply"; readonly "outcome": MetadataFieldsApplyOutcomeV1}
  | {readonly "kind": "reject"; readonly "plan": MetadataRejectPlanV1};

export const MetadataPreparationV1Serde: Serde<MetadataPreparationV1> = defineSerde<MetadataPreparationV1>({kind:'enum',tag:"kind",variants:[
{name:"update",shape:{kind:'struct',denyUnknown:true,fields:{
  "plan": {shape: {kind: 'ref', resolve: () => MetadataUpdatePlanV1Serde.shape}}
}}},
{name:"confirm",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => MetadataConfirmOutcomeV1Serde.shape}}
}}},
{name:"fullApply",shape:{kind:'struct',denyUnknown:true,fields:{
  "plan": {shape: {kind: 'ref', resolve: () => MetadataFullApplyPlanV1Serde.shape}}
}}},
{name:"fieldsApply",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => MetadataFieldsApplyOutcomeV1Serde.shape}}
}}},
{name:"reject",shape:{kind:'struct',denyUnknown:true,fields:{
  "plan": {shape: {kind: 'ref', resolve: () => MetadataRejectPlanV1Serde.shape}}
}}}
]});
