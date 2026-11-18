/** Migrated from packages/workbench-native-sdk/src/nal_mutation/plans.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "../json-wire.js";
import type {SerdeResult, Serde, Shape} from "../serde.js";
import {defineSerde} from "../serde.js";
import {type BootstrapInputV1, BootstrapInputV1Serde} from "../nal-bootstrap.js";
import {type BootstrapPreparationV1, BootstrapPreparationV1Serde} from "../nal-bootstrap/plans.js";
import {type NalRule, NalRuleSerde} from "../nal-state.js";
import {type NalAnnotation, NalAnnotationSerde} from "../nal-annotation.js";
import {type NalAnnotationLinkPreparation, NalAnnotationLinkPreparationSerde} from "../nal-annotation-prepare.js";

export interface NalMutationPrepareInput {
  readonly "bootstrap": BootstrapInputV1;
  readonly "mutationJson": string;
}

export const NalMutationPrepareInputSerde: Serde<NalMutationPrepareInput> = defineSerde<NalMutationPrepareInput>({kind:'struct',denyUnknown:true,fields:{
  "bootstrap": {shape: {kind: 'ref', resolve: () => BootstrapInputV1Serde.shape}},
  "mutationJson": {shape: {kind: 'string'}}
}});

export interface NalMutationPreparation {
  readonly "bootstrap": BootstrapPreparationV1;
  readonly "decision": NalMutationDecision;
  readonly "ruleProjection": readonly (NalRule)[];
}

export const NalMutationPreparationSerde: Serde<NalMutationPreparation> = defineSerde<NalMutationPreparation>({kind:'struct',denyUnknown:true,fields:{
  "bootstrap": {shape: {kind: 'ref', resolve: () => BootstrapPreparationV1Serde.shape}},
  "decision": {shape: {kind: 'ref', resolve: () => NalMutationDecisionSerde.shape}},
  "ruleProjection": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => NalRuleSerde.shape}}}
}});

export type NalMutationRejection =
  "termStructureTooLarge"
  | "productArity"
  | "invalidTermIdentity"
  | "missingTerm"
  | "invalidConceptKind"
  | "conceptUsedAsRelation"
  | "notRelation"
  | "invalidStatementCount"
  | "invalidStatementIdentityOrOrigin"
  | "missingConcept"
  | "missingStatement";

export const NalMutationRejectionSerde: Serde<NalMutationRejection> = defineSerde<NalMutationRejection>({kind:'enum',variants:[
{name:"termStructureTooLarge",shape:{kind:'unit'},unit:true},
{name:"productArity",shape:{kind:'unit'},unit:true},
{name:"invalidTermIdentity",shape:{kind:'unit'},unit:true},
{name:"missingTerm",shape:{kind:'unit'},unit:true},
{name:"invalidConceptKind",shape:{kind:'unit'},unit:true},
{name:"conceptUsedAsRelation",shape:{kind:'unit'},unit:true},
{name:"notRelation",shape:{kind:'unit'},unit:true},
{name:"invalidStatementCount",shape:{kind:'unit'},unit:true},
{name:"invalidStatementIdentityOrOrigin",shape:{kind:'unit'},unit:true},
{name:"missingConcept",shape:{kind:'unit'},unit:true},
{name:"missingStatement",shape:{kind:'unit'},unit:true}
]});

export type NalMutationDecision =
  {readonly "kind": "deferredAfterBootstrap"; }
  | {readonly "kind": "prepared"; readonly "mutation": NalMutationPlan};

export const NalMutationDecisionSerde: Serde<NalMutationDecision> = defineSerde<NalMutationDecision>({kind:'enum',tag:"kind",variants:[
{name:"deferredAfterBootstrap",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"prepared",shape:{kind:'struct',denyUnknown:true,fields:{
  "mutation": {shape: {kind: 'ref', resolve: () => NalMutationPlanSerde.shape}}
}}}
]});

export type NalMutationPlan =
  {readonly "kind": "deleteConcept"; readonly "id": string; readonly "missingRejection": NalMutationRejection}
  | {readonly "kind": "setConceptKind"; readonly "conceptId": string; readonly "term": NalTermPreparation; readonly "afterTerm": NalConceptKindPreparation}
  | {readonly "kind": "setTransitivity"; readonly "relationConceptId": string; readonly "term": NalTermPreparation; readonly "action": NalTransitivityAction}
  | {readonly "kind": "addStatements"; readonly "batch": NalStatementBatchPreparation}
  | {readonly "kind": "deleteStatement"; readonly "id": string; readonly "missingRejection": NalMutationRejection}
  | {readonly "kind": "linkAnnotation"; readonly "annotation": NalAnnotation; readonly "link": NalAnnotationLinkPreparation}
  | {readonly "kind": "unlinkAnnotation"; readonly "id": string};

export const NalMutationPlanSerde: Serde<NalMutationPlan> = defineSerde<NalMutationPlan>({kind:'enum',tag:"kind",variants:[
{name:"deleteConcept",shape:{kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "missingRejection": {shape: {kind: 'ref', resolve: () => NalMutationRejectionSerde.shape}}
}}},
{name:"setConceptKind",shape:{kind:'struct',denyUnknown:true,fields:{
  "conceptId": {shape: {kind: 'string'}},
  "term": {shape: {kind: 'ref', resolve: () => NalTermPreparationSerde.shape}},
  "afterTerm": {shape: {kind: 'ref', resolve: () => NalConceptKindPreparationSerde.shape}}
}}},
{name:"setTransitivity",shape:{kind:'struct',denyUnknown:true,fields:{
  "relationConceptId": {shape: {kind: 'string'}},
  "term": {shape: {kind: 'ref', resolve: () => NalTermPreparationSerde.shape}},
  "action": {shape: {kind: 'ref', resolve: () => NalTransitivityActionSerde.shape}}
}}},
{name:"addStatements",shape:{kind:'struct',denyUnknown:true,fields:{
  "batch": {shape: {kind: 'ref', resolve: () => NalStatementBatchPreparationSerde.shape}}
}}},
{name:"deleteStatement",shape:{kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "missingRejection": {shape: {kind: 'ref', resolve: () => NalMutationRejectionSerde.shape}}
}}},
{name:"linkAnnotation",shape:{kind:'struct',denyUnknown:true,fields:{
  "annotation": {shape: {kind: 'ref', resolve: () => NalAnnotationSerde.shape}},
  "link": {shape: {kind: 'ref', resolve: () => NalAnnotationLinkPreparationSerde.shape}}
}}},
{name:"unlinkAnnotation",shape:{kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}}
}}}
]});

export type NalTermPreparation =
  {readonly "kind": "rejected"; readonly "reason": NalMutationRejection}
  | {readonly "kind": "product"; readonly "terms": readonly (NalTermPreparation)[]}
  | {readonly "kind": "concept"; readonly "id": string; readonly "missingRejection": NalMutationRejection}
  | {readonly "kind": "paper"; readonly "id": string; readonly "missingRejection": NalMutationRejection};

export const NalTermPreparationSerde: Serde<NalTermPreparation> = defineSerde<NalTermPreparation>({kind:'enum',tag:"kind",variants:[
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "reason": {shape: {kind: 'ref', resolve: () => NalMutationRejectionSerde.shape}}
}}},
{name:"product",shape:{kind:'struct',denyUnknown:true,fields:{
  "terms": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => NalTermPreparationSerde.shape}}}
}}},
{name:"concept",shape:{kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "missingRejection": {shape: {kind: 'ref', resolve: () => NalMutationRejectionSerde.shape}}
}}},
{name:"paper",shape:{kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "missingRejection": {shape: {kind: 'ref', resolve: () => NalMutationRejectionSerde.shape}}
}}}
]});

export type NalConceptKindPreparation =
  {readonly "kind": "rejected"; readonly "reason": NalMutationRejection}
  | {readonly "kind": "readUsage"; readonly "conceptKind": string; readonly "onUsed": NalUsageCondition};

export const NalConceptKindPreparationSerde: Serde<NalConceptKindPreparation> = defineSerde<NalConceptKindPreparation>({kind:'enum',tag:"kind",variants:[
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "reason": {shape: {kind: 'ref', resolve: () => NalMutationRejectionSerde.shape}}
}}},
{name:"readUsage",shape:{kind:'struct',denyUnknown:true,fields:{
  "conceptKind": {shape: {kind: 'string'}},
  "onUsed": {shape: {kind: 'ref', resolve: () => NalUsageConditionSerde.shape}}
}}}
]});

export type NalUsageCondition =
  {readonly "kind": "continue"; }
  | {readonly "kind": "reject"; readonly "reason": NalMutationRejection};

export const NalUsageConditionSerde: Serde<NalUsageCondition> = defineSerde<NalUsageCondition>({kind:'enum',tag:"kind",variants:[
{name:"continue",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"reject",shape:{kind:'struct',denyUnknown:true,fields:{
  "reason": {shape: {kind: 'ref', resolve: () => NalMutationRejectionSerde.shape}}
}}}
]});

export type NalTransitivityAction =
  {readonly "kind": "enable"; readonly "missingRejection": NalMutationRejection}
  | {readonly "kind": "disable"; };

export const NalTransitivityActionSerde: Serde<NalTransitivityAction> = defineSerde<NalTransitivityAction>({kind:'enum',tag:"kind",variants:[
{name:"enable",shape:{kind:'struct',denyUnknown:true,fields:{
  "missingRejection": {shape: {kind: 'ref', resolve: () => NalMutationRejectionSerde.shape}}
}}},
{name:"disable",shape:{kind:'struct',denyUnknown:true,fields:{

}}}
]});

export type NalStatementBatchPreparation =
  {readonly "kind": "rejected"; readonly "reason": NalMutationRejection}
  | {readonly "kind": "prepared"; readonly "statements": readonly (NalStatementPreparation)[]};

export const NalStatementBatchPreparationSerde: Serde<NalStatementBatchPreparation> = defineSerde<NalStatementBatchPreparation>({kind:'enum',tag:"kind",variants:[
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "reason": {shape: {kind: 'ref', resolve: () => NalMutationRejectionSerde.shape}}
}}},
{name:"prepared",shape:{kind:'struct',denyUnknown:true,fields:{
  "statements": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => NalStatementPreparationSerde.shape}}}
}}}
]});

export type NalStatementPreparation =
  {readonly "kind": "rejectedIdentity"; readonly "id": string; readonly "origin": string; readonly "reason": NalMutationRejection}
  | {readonly "kind": "subjectRejected"; readonly "id": string; readonly "origin": string; readonly "subject": NalTermPreparation}
  | {readonly "kind": "predicateRejected"; readonly "id": string; readonly "origin": string; readonly "subject": NalTermPreparation; readonly "predicate": NalTermPreparation}
  | {readonly "kind": "ready"; readonly "id": string; readonly "origin": string; readonly "subject": NalTermPreparation; readonly "predicate": NalTermPreparation; readonly "subjectJson": string; readonly "predicateJson": string};

export const NalStatementPreparationSerde: Serde<NalStatementPreparation> = defineSerde<NalStatementPreparation>({kind:'enum',tag:"kind",variants:[
{name:"rejectedIdentity",shape:{kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "origin": {shape: {kind: 'string'}},
  "reason": {shape: {kind: 'ref', resolve: () => NalMutationRejectionSerde.shape}}
}}},
{name:"subjectRejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "origin": {shape: {kind: 'string'}},
  "subject": {shape: {kind: 'ref', resolve: () => NalTermPreparationSerde.shape}}
}}},
{name:"predicateRejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "origin": {shape: {kind: 'string'}},
  "subject": {shape: {kind: 'ref', resolve: () => NalTermPreparationSerde.shape}},
  "predicate": {shape: {kind: 'ref', resolve: () => NalTermPreparationSerde.shape}}
}}},
{name:"ready",shape:{kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "origin": {shape: {kind: 'string'}},
  "subject": {shape: {kind: 'ref', resolve: () => NalTermPreparationSerde.shape}},
  "predicate": {shape: {kind: 'ref', resolve: () => NalTermPreparationSerde.shape}},
  "subjectJson": {shape: {kind: 'string'}},
  "predicateJson": {shape: {kind: 'string'}}
}}}
]});
