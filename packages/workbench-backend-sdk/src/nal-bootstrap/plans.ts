/** Migrated from packages/workbench-native-sdk/src/nal_bootstrap/plans.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "../json-wire.js";
import type {SerdeResult, Serde, Shape} from "../serde.js";
import {defineSerde} from "../serde.js";
import {type BootstrapPhaseV1, BootstrapPhaseV1Serde} from "../nal-bootstrap.js";
import {type ConceptCallKeyV1, ConceptCallKeyV1Serde} from "./probes.js";
import {type KnowledgeTerm, KnowledgeTermSerde} from "../knowledge-snapshot.js";
import {type PreparedSemanticSpaceV1, PreparedSemanticSpaceV1Serde} from "./probes.js";
import {type SourceProbe, SourceProbeSerde} from "../nal-bootstrap.js";
import {type RawNalStatementV1, RawNalStatementV1Serde} from "./source.js";
import {type RawNalStateV1, RawNalStateV1Serde} from "./source.js";
import {type NalRule, NalRuleSerde} from "../nal-state.js";

export type BootstrapRejectionV1 =
  "emptyTerm"
  | "termTooLong"
  | "invalidNameLength"
  | "emptyNameContext"
  | "conceptFieldsTooLong"
  | "nameUnavailable"
  | "invalidStructure";

export const BootstrapRejectionV1Serde: Serde<BootstrapRejectionV1> = defineSerde<BootstrapRejectionV1>({kind:'enum',variants:[
{name:"emptyTerm",shape:{kind:'unit'},unit:true},
{name:"termTooLong",shape:{kind:'unit'},unit:true},
{name:"invalidNameLength",shape:{kind:'unit'},unit:true},
{name:"emptyNameContext",shape:{kind:'unit'},unit:true},
{name:"conceptFieldsTooLong",shape:{kind:'unit'},unit:true},
{name:"nameUnavailable",shape:{kind:'unit'},unit:true},
{name:"invalidStructure",shape:{kind:'unit'},unit:true}
]});

export type BootstrapStopReasonV1 =
  {readonly "kind": "deferred"; }
  | {readonly "kind": "rejected"; readonly "reason": BootstrapRejectionV1}
  | {readonly "kind": "invalidBinding"; };

export const BootstrapStopReasonV1Serde: Serde<BootstrapStopReasonV1> = defineSerde<BootstrapStopReasonV1>({kind:'enum',tag:"kind",variants:[
{name:"deferred",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "reason": {shape: {kind: 'ref', resolve: () => BootstrapRejectionV1Serde.shape}}
}}},
{name:"invalidBinding",shape:{kind:'struct',denyUnknown:true,fields:{

}}}
]});

export interface BootstrapStopV1 {
  readonly "phase": BootstrapPhaseV1;
  readonly "conceptKey": (ConceptCallKeyV1 | null);
  readonly "statementId": (string | null);
  readonly "reason": BootstrapStopReasonV1;
}

export const BootstrapStopV1Serde: Serde<BootstrapStopV1> = defineSerde<BootstrapStopV1>({kind:'struct',denyUnknown:true,fields:{
  "phase": {shape: {kind: 'ref', resolve: () => BootstrapPhaseV1Serde.shape}},
  "conceptKey": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => ConceptCallKeyV1Serde.shape}}},
  "statementId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "reason": {shape: {kind: 'ref', resolve: () => BootstrapStopReasonV1Serde.shape}}
}});

export type TermResolutionV1 =
  {readonly "kind": "existing"; readonly "term": KnowledgeTerm}
  | {readonly "kind": "create"; readonly "id": string; readonly "text": string; readonly "normalizedText": string; readonly "language": string; readonly "revisionId": string}
  | {readonly "kind": "planned"; readonly "id": string; readonly "text": string; readonly "normalizedText": string; readonly "language": string};

export const TermResolutionV1Serde: Serde<TermResolutionV1> = defineSerde<TermResolutionV1>({kind:'enum',tag:"kind",variants:[
{name:"existing",shape:{kind:'struct',denyUnknown:true,fields:{
  "term": {shape: {kind: 'ref', resolve: () => KnowledgeTermSerde.shape}}
}}},
{name:"create",shape:{kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "text": {shape: {kind: 'string'}},
  "normalizedText": {shape: {kind: 'string'}},
  "language": {shape: {kind: 'string'}},
  "revisionId": {shape: {kind: 'string'}}
}}},
{name:"planned",shape:{kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "text": {shape: {kind: 'string'}},
  "normalizedText": {shape: {kind: 'string'}},
  "language": {shape: {kind: 'string'}}
}}}
]});

export interface PreparedConceptDetailsV1 {
  readonly "label": string;
  readonly "explanation": string;
  readonly "disambiguation": string;
  readonly "domain": string;
  readonly "tradition": string;
  readonly "period": string;
  readonly "rejection": (BootstrapRejectionV1 | null);
  readonly "available": boolean;
}

export const PreparedConceptDetailsV1Serde: Serde<PreparedConceptDetailsV1> = defineSerde<PreparedConceptDetailsV1>({kind:'struct',denyUnknown:true,fields:{
  "label": {shape: {kind: 'string'}},
  "explanation": {shape: {kind: 'string'}},
  "disambiguation": {shape: {kind: 'string'}},
  "domain": {shape: {kind: 'string'}},
  "tradition": {shape: {kind: 'string'}},
  "period": {shape: {kind: 'string'}},
  "rejection": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => BootstrapRejectionV1Serde.shape}}},
  "available": {shape: {kind: 'bool'}}
}});

export interface PreparedRepresentationV1 {
  readonly "id": string;
  readonly "existing": boolean;
  readonly "renderedText": string;
  readonly "inputSha256": string;
  readonly "renderVersion": string;
  readonly "language": string;
}

export const PreparedRepresentationV1Serde: Serde<PreparedRepresentationV1> = defineSerde<PreparedRepresentationV1>({kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "existing": {shape: {kind: 'bool'}},
  "renderedText": {shape: {kind: 'string'}},
  "inputSha256": {shape: {kind: 'string'}},
  "renderVersion": {shape: {kind: 'string'}},
  "language": {shape: {kind: 'string'}}
}});

export interface PreparedGenerationV1 {
  readonly "id": string;
  readonly "embeddingSpaceId": string;
  readonly "generation": bigint;
  readonly "create": boolean;
  readonly "relativeDatabasePath": string;
}

export const PreparedGenerationV1Serde: Serde<PreparedGenerationV1> = defineSerde<PreparedGenerationV1>({kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "embeddingSpaceId": {shape: {kind: 'string'}},
  "generation": {shape: {kind: 'i64'}},
  "create": {shape: {kind: 'bool'}},
  "relativeDatabasePath": {shape: {kind: 'string'}}
}});

export type QueueResolutionV1 =
  {readonly "kind": "existing"; readonly "jobId": string}
  | {readonly "kind": "create"; readonly "recordId": string; readonly "jobId": string; readonly "rowId": string; readonly "idempotencyKey": string};

export const QueueResolutionV1Serde: Serde<QueueResolutionV1> = defineSerde<QueueResolutionV1>({kind:'enum',tag:"kind",variants:[
{name:"existing",shape:{kind:'struct',denyUnknown:true,fields:{
  "jobId": {shape: {kind: 'string'}}
}}},
{name:"create",shape:{kind:'struct',denyUnknown:true,fields:{
  "recordId": {shape: {kind: 'string'}},
  "jobId": {shape: {kind: 'string'}},
  "rowId": {shape: {kind: 'string'}},
  "idempotencyKey": {shape: {kind: 'string'}}
}}}
]});

export interface PreparedSemanticQueueV1 {
  readonly "space": PreparedSemanticSpaceV1;
  readonly "generation": PreparedGenerationV1;
  readonly "job": QueueResolutionV1;
}

export const PreparedSemanticQueueV1Serde: Serde<PreparedSemanticQueueV1> = defineSerde<PreparedSemanticQueueV1>({kind:'struct',denyUnknown:true,fields:{
  "space": {shape: {kind: 'ref', resolve: () => PreparedSemanticSpaceV1Serde.shape}},
  "generation": {shape: {kind: 'ref', resolve: () => PreparedGenerationV1Serde.shape}},
  "job": {shape: {kind: 'ref', resolve: () => QueueResolutionV1Serde.shape}}
}});

export interface PreparedConceptV1 {
  readonly "key": ConceptCallKeyV1;
  readonly "term": SourceProbe<TermResolutionV1>;
  readonly "conceptId": string;
  readonly "conceptRevisionId": string;
  readonly "nameChecks": readonly (NameCheckV1)[];
  readonly "details": SourceProbe<PreparedConceptDetailsV1>;
  readonly "representation": SourceProbe<PreparedRepresentationV1>;
  readonly "semanticGeneration": SourceProbe<PreparedGenerationV1>;
  readonly "semanticQueue": SourceProbe<(PreparedSemanticQueueV1 | null)>;
}

export const PreparedConceptV1Serde: Serde<PreparedConceptV1> = defineSerde<PreparedConceptV1>({kind:'struct',denyUnknown:true,fields:{
  "key": {shape: {kind: 'ref', resolve: () => ConceptCallKeyV1Serde.shape}},
  "term": {shape: {kind: 'ref', resolve: () => SourceProbeSerde({kind: 'ref', resolve: () => TermResolutionV1Serde.shape}).shape}},
  "conceptId": {shape: {kind: 'string'}},
  "conceptRevisionId": {shape: {kind: 'string'}},
  "nameChecks": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => NameCheckV1Serde.shape}}},
  "details": {shape: {kind: 'ref', resolve: () => SourceProbeSerde({kind: 'ref', resolve: () => PreparedConceptDetailsV1Serde.shape}).shape}},
  "representation": {shape: {kind: 'ref', resolve: () => SourceProbeSerde({kind: 'ref', resolve: () => PreparedRepresentationV1Serde.shape}).shape}},
  "semanticGeneration": {shape: {kind: 'ref', resolve: () => SourceProbeSerde({kind: 'ref', resolve: () => PreparedGenerationV1Serde.shape}).shape}},
  "semanticQueue": {shape: {kind: 'ref', resolve: () => SourceProbeSerde({kind: 'option', item: {kind: 'ref', resolve: () => PreparedSemanticQueueV1Serde.shape}}).shape}}
}});

export interface NameCheckV1 {
  readonly "candidate": string;
  readonly "exists": boolean;
}

export const NameCheckV1Serde: Serde<NameCheckV1> = defineSerde<NameCheckV1>({kind:'struct',denyUnknown:true,fields:{
  "candidate": {shape: {kind: 'string'}},
  "exists": {shape: {kind: 'bool'}}
}});

export interface CollectionBindingV1 {
  readonly "sourceId": string;
  readonly "conceptId": string;
}

export const CollectionBindingV1Serde: Serde<CollectionBindingV1> = defineSerde<CollectionBindingV1>({kind:'struct',denyUnknown:true,fields:{
  "sourceId": {shape: {kind: 'string'}},
  "conceptId": {shape: {kind: 'string'}}
}});

export interface TypePredicateBindingV1 {
  readonly "sourceId": string;
  readonly "conceptId": string;
  readonly "directed": boolean;
}

export const TypePredicateBindingV1Serde: Serde<TypePredicateBindingV1> = defineSerde<TypePredicateBindingV1>({kind:'struct',denyUnknown:true,fields:{
  "sourceId": {shape: {kind: 'string'}},
  "conceptId": {shape: {kind: 'string'}},
  "directed": {shape: {kind: 'bool'}}
}});

export type ImportPreparationV1 =
  {readonly "kind": "skipped"; }
  | (PreparedImportV1 & {readonly "kind": "prepared"});

export const ImportPreparationV1Serde: Serde<ImportPreparationV1> = defineSerde<ImportPreparationV1>({kind:'enum',tag:"kind",variants:[
{name:"skipped",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"prepared",shape:{kind: 'ref', resolve: () => PreparedImportV1Serde.shape}}
]});

export interface PreparedImportV1 {
  readonly "membership": (string | null);
  readonly "tagged": (string | null);
  readonly "collections": readonly (CollectionBindingV1)[];
  readonly "linkedPredicate": (string | null);
  readonly "typePredicates": readonly (TypePredicateBindingV1)[];
  readonly "relatedFieldProbe": (RelatedFieldProbeV1 | null);
  readonly "subfieldPredicate": (string | null);
  readonly "linkedStatements": readonly (PreparedNalStatementV1)[];
  readonly "relationStatements": readonly (PreparedNalStatementV1)[];
  readonly "membershipStatements": readonly (PreparedNalStatementV1)[];
  readonly "assignmentStatements": readonly (PreparedNalStatementV1)[];
}

export const PreparedImportV1Serde: Serde<PreparedImportV1> = defineSerde<PreparedImportV1>({kind:'struct',denyUnknown:true,fields:{
  "membership": {shape: {kind: 'option', item: {kind: 'string'}}},
  "tagged": {shape: {kind: 'option', item: {kind: 'string'}}},
  "collections": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => CollectionBindingV1Serde.shape}}},
  "linkedPredicate": {shape: {kind: 'option', item: {kind: 'string'}}},
  "typePredicates": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => TypePredicateBindingV1Serde.shape}}},
  "relatedFieldProbe": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => RelatedFieldProbeV1Serde.shape}}},
  "subfieldPredicate": {shape: {kind: 'option', item: {kind: 'string'}}},
  "linkedStatements": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => PreparedNalStatementV1Serde.shape}}},
  "relationStatements": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => PreparedNalStatementV1Serde.shape}}},
  "membershipStatements": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => PreparedNalStatementV1Serde.shape}}},
  "assignmentStatements": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => PreparedNalStatementV1Serde.shape}}}
}});

export interface RelatedFieldProbeV1 {
  readonly "sourceId": string;
  readonly "result": SourceProbe<boolean>;
}

export const RelatedFieldProbeV1Serde: Serde<RelatedFieldProbeV1> = defineSerde<RelatedFieldProbeV1>({kind:'struct',denyUnknown:true,fields:{
  "sourceId": {shape: {kind: 'string'}},
  "result": {shape: {kind: 'ref', resolve: () => SourceProbeSerde({kind: 'bool'}).shape}}
}});

export interface PreparedNalStatementV1 {
  readonly "statement": RawNalStatementV1;
  readonly "relationConceptId": (string | null);
}

export const PreparedNalStatementV1Serde: Serde<PreparedNalStatementV1> = defineSerde<PreparedNalStatementV1>({kind:'struct',denyUnknown:true,fields:{
  "statement": {shape: {kind: 'ref', resolve: () => RawNalStatementV1Serde.shape}},
  "relationConceptId": {shape: {kind: 'option', item: {kind: 'string'}}}
}});

export type RepairPreparationV1 =
  {readonly "kind": "skipped"; }
  | {readonly "kind": "prepared"; readonly "relation": (string | null); readonly "rewrites": readonly (RawNalStatementV1)[]};

export const RepairPreparationV1Serde: Serde<RepairPreparationV1> = defineSerde<RepairPreparationV1>({kind:'enum',tag:"kind",variants:[
{name:"skipped",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"prepared",shape:{kind:'struct',denyUnknown:true,fields:{
  "relation": {shape: {kind: 'option', item: {kind: 'string'}}},
  "rewrites": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => RawNalStatementV1Serde.shape}}}
}}}
]});

export type CleanupPreparationV1 =
  {readonly "kind": "skipped"; }
  | {readonly "kind": "prepared"; readonly "deleteIds": readonly (string)[]; readonly "expectedPostRepair": RawNalStateV1}
  | {readonly "kind": "decodeAtOriginalPoint"; }
  | {readonly "kind": "deferred"; };

export const CleanupPreparationV1Serde: Serde<CleanupPreparationV1> = defineSerde<CleanupPreparationV1>({kind:'enum',tag:"kind",variants:[
{name:"skipped",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"prepared",shape:{kind:'struct',denyUnknown:true,fields:{
  "deleteIds": {shape: {kind: 'array', item: {kind: 'string'}}},
  "expectedPostRepair": {shape: {kind: 'ref', resolve: () => RawNalStateV1Serde.shape}}
}}},
{name:"decodeAtOriginalPoint",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"deferred",shape:{kind:'struct',denyUnknown:true,fields:{

}}}
]});

export type StateProjectionV1 =
  {readonly "kind": "prepared"; readonly "rawState": RawNalStateV1; readonly "rules": readonly (NalRule)[]}
  | {readonly "kind": "decodeAtOriginalPoint"; }
  | {readonly "kind": "deferred"; };

export const StateProjectionV1Serde: Serde<StateProjectionV1> = defineSerde<StateProjectionV1>({kind:'enum',tag:"kind",variants:[
{name:"prepared",shape:{kind:'struct',denyUnknown:true,fields:{
  "rawState": {shape: {kind: 'ref', resolve: () => RawNalStateV1Serde.shape}},
  "rules": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => NalRuleSerde.shape}}}
}}},
{name:"decodeAtOriginalPoint",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"deferred",shape:{kind:'struct',denyUnknown:true,fields:{

}}}
]});

export interface BootstrapPreparationV1 {
  readonly "concepts": readonly (PreparedConceptV1)[];
  readonly "import": ImportPreparationV1;
  readonly "repair": RepairPreparationV1;
  readonly "cleanup": CleanupPreparationV1;
  readonly "finalProjection": StateProjectionV1;
  readonly "terminal": (BootstrapStopV1 | null);
}

export const BootstrapPreparationV1Serde: Serde<BootstrapPreparationV1> = defineSerde<BootstrapPreparationV1>({kind:'struct',denyUnknown:true,fields:{
  "concepts": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => PreparedConceptV1Serde.shape}}},
  "import": {shape: {kind: 'ref', resolve: () => ImportPreparationV1Serde.shape}},
  "repair": {shape: {kind: 'ref', resolve: () => RepairPreparationV1Serde.shape}},
  "cleanup": {shape: {kind: 'ref', resolve: () => CleanupPreparationV1Serde.shape}},
  "finalProjection": {shape: {kind: 'ref', resolve: () => StateProjectionV1Serde.shape}},
  "terminal": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => BootstrapStopV1Serde.shape}}}
}});
