/** Migrated from packages/workbench-native-sdk/src/nal_bootstrap/source.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "../json-wire.js";
import type {SerdeResult, Serde, Shape} from "../serde.js";
import {defineSerde} from "../serde.js";
import {type SourceProbe, SourceProbeSerde} from "../nal-bootstrap.js";
import {type NalConcept, NalConceptSerde} from "../nal-state.js";
import {type NalAnnotation, NalAnnotationSerde} from "../nal-annotation.js";

export interface BootstrapSourceV1 {
  readonly "legacyImported": SourceProbe<boolean>;
  readonly "collections": SourceProbe<readonly (LegacyCollectionV1)[]>;
  readonly "relationTypes": SourceProbe<readonly (LegacyRelationTypeV1)[]>;
  readonly "relatedFieldUsed": SourceProbe<boolean>;
  readonly "relations": SourceProbe<readonly (LegacyRelationV1)[]>;
  readonly "memberships": SourceProbe<readonly (LegacyMembershipV1)[]>;
  readonly "assignments": SourceProbe<readonly (LegacyAssignmentV1)[]>;
  readonly "repairVersion": SourceProbe<bigint>;
  readonly "repairRecords": SourceProbe<readonly (RepairRecordV1)[]>;
  readonly "cleanupExists": SourceProbe<boolean>;
  readonly "rawState": SourceProbe<RawNalStateV1>;
  readonly "occupiedNameKeys": SourceProbe<readonly (string)[]>;
  readonly "configuredEmbedding": SourceProbe<(ConfiguredEmbeddingV1 | null)>;
}

export const BootstrapSourceV1Serde: Serde<BootstrapSourceV1> = defineSerde<BootstrapSourceV1>({kind:'struct',denyUnknown:true,fields:{
  "legacyImported": {shape: {kind: 'ref', resolve: () => SourceProbeSerde({kind: 'bool'}).shape}},
  "collections": {shape: {kind: 'ref', resolve: () => SourceProbeSerde({kind: 'array', item: {kind: 'ref', resolve: () => LegacyCollectionV1Serde.shape}}).shape}},
  "relationTypes": {shape: {kind: 'ref', resolve: () => SourceProbeSerde({kind: 'array', item: {kind: 'ref', resolve: () => LegacyRelationTypeV1Serde.shape}}).shape}},
  "relatedFieldUsed": {shape: {kind: 'ref', resolve: () => SourceProbeSerde({kind: 'bool'}).shape}},
  "relations": {shape: {kind: 'ref', resolve: () => SourceProbeSerde({kind: 'array', item: {kind: 'ref', resolve: () => LegacyRelationV1Serde.shape}}).shape}},
  "memberships": {shape: {kind: 'ref', resolve: () => SourceProbeSerde({kind: 'array', item: {kind: 'ref', resolve: () => LegacyMembershipV1Serde.shape}}).shape}},
  "assignments": {shape: {kind: 'ref', resolve: () => SourceProbeSerde({kind: 'array', item: {kind: 'ref', resolve: () => LegacyAssignmentV1Serde.shape}}).shape}},
  "repairVersion": {shape: {kind: 'ref', resolve: () => SourceProbeSerde({kind: 'i64'}).shape}},
  "repairRecords": {shape: {kind: 'ref', resolve: () => SourceProbeSerde({kind: 'array', item: {kind: 'ref', resolve: () => RepairRecordV1Serde.shape}}).shape}},
  "cleanupExists": {shape: {kind: 'ref', resolve: () => SourceProbeSerde({kind: 'bool'}).shape}},
  "rawState": {shape: {kind: 'ref', resolve: () => SourceProbeSerde({kind: 'ref', resolve: () => RawNalStateV1Serde.shape}).shape}},
  "occupiedNameKeys": {shape: {kind: 'ref', resolve: () => SourceProbeSerde({kind: 'array', item: {kind: 'string'}}).shape}},
  "configuredEmbedding": {shape: {kind: 'ref', resolve: () => SourceProbeSerde({kind: 'option', item: {kind: 'ref', resolve: () => ConfiguredEmbeddingV1Serde.shape}}).shape}}
}});

export interface LegacyCollectionV1 {
  readonly "id": string;
  readonly "name": string;
  readonly "description": string;
  readonly "conceptId": (string | null);
}

export const LegacyCollectionV1Serde: Serde<LegacyCollectionV1> = defineSerde<LegacyCollectionV1>({kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "name": {shape: {kind: 'string'}},
  "description": {shape: {kind: 'string'}},
  "conceptId": {shape: {kind: 'option', item: {kind: 'string'}}}
}});

export interface LegacyRelationTypeV1 {
  readonly "id": string;
  readonly "name": string;
  readonly "inverseName": string;
  readonly "directed": boolean;
}

export const LegacyRelationTypeV1Serde: Serde<LegacyRelationTypeV1> = defineSerde<LegacyRelationTypeV1>({kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "name": {shape: {kind: 'string'}},
  "inverseName": {shape: {kind: 'string'}},
  "directed": {shape: {kind: 'bool'}}
}});

export interface LegacyRelationV1 {
  readonly "id": string;
  readonly "sourceId": string;
  readonly "targetId": string;
  readonly "typeId": string;
}

export const LegacyRelationV1Serde: Serde<LegacyRelationV1> = defineSerde<LegacyRelationV1>({kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "sourceId": {shape: {kind: 'string'}},
  "targetId": {shape: {kind: 'string'}},
  "typeId": {shape: {kind: 'string'}}
}});

export interface LegacyMembershipV1 {
  readonly "itemId": string;
  readonly "collectionId": string;
}

export const LegacyMembershipV1Serde: Serde<LegacyMembershipV1> = defineSerde<LegacyMembershipV1>({kind:'struct',denyUnknown:true,fields:{
  "itemId": {shape: {kind: 'string'}},
  "collectionId": {shape: {kind: 'string'}}
}});

export interface LegacyAssignmentV1 {
  readonly "itemId": string;
  readonly "relationId": string;
}

export const LegacyAssignmentV1Serde: Serde<LegacyAssignmentV1> = defineSerde<LegacyAssignmentV1>({kind:'struct',denyUnknown:true,fields:{
  "itemId": {shape: {kind: 'string'}},
  "relationId": {shape: {kind: 'string'}}
}});

export interface RepairRecordV1 {
  readonly "id": string;
  readonly "subjectJson": string;
  readonly "predicateJson": string;
}

export const RepairRecordV1Serde: Serde<RepairRecordV1> = defineSerde<RepairRecordV1>({kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "subjectJson": {shape: {kind: 'string'}},
  "predicateJson": {shape: {kind: 'string'}}
}});

export interface ConfiguredEmbeddingV1 {
  readonly "region": string;
  readonly "modelId": string;
}

export const ConfiguredEmbeddingV1Serde: Serde<ConfiguredEmbeddingV1> = defineSerde<ConfiguredEmbeddingV1>({kind:'struct',denyUnknown:true,fields:{
  "region": {shape: {kind: 'string'}},
  "modelId": {shape: {kind: 'string'}}
}});

export interface RawNalStatementV1 {
  readonly "id": string;
  readonly "subjectJson": string;
  readonly "predicateJson": string;
  readonly "origin": string;
}

export const RawNalStatementV1Serde: Serde<RawNalStatementV1> = defineSerde<RawNalStatementV1>({kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "subjectJson": {shape: {kind: 'string'}},
  "predicateJson": {shape: {kind: 'string'}},
  "origin": {shape: {kind: 'string'}}
}});

export interface RawNalStateV1 {
  readonly "revision": bigint;
  readonly "concepts": readonly (NalConcept)[];
  readonly "statements": readonly (RawNalStatementV1)[];
  readonly "annotations": readonly (NalAnnotation)[];
  readonly "relationConceptIds": readonly (string)[];
}

export const RawNalStateV1Serde: Serde<RawNalStateV1> = defineSerde<RawNalStateV1>({kind:'struct',denyUnknown:true,fields:{
  "revision": {shape: {kind: 'i64'}},
  "concepts": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => NalConceptSerde.shape}}},
  "statements": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => RawNalStatementV1Serde.shape}}},
  "annotations": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => NalAnnotationSerde.shape}}},
  "relationConceptIds": {shape: {kind: 'array', item: {kind: 'string'}}}
}});
