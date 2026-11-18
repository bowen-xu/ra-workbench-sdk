import {unitMatchesDecision} from './unit.js';
/** Migrated from packages/workbench-native-sdk/src/paper_confirmation/wire.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "../json-wire.js";
import type {SerdeResult, Serde, Shape} from "../serde.js";
import {defineSerde} from "../serde.js";
import {type PaperConfirmationRequestV1, PaperConfirmationRequestV1Serde} from "../paper-confirmation.js";
import {type AiCandidate, AiCandidateSerde} from "../candidate-review/contracts.js";
import {type AiOverviewFieldConfirmationDraft, AiOverviewFieldConfirmationDraftSerde} from "./contracts.js";
import {type PaperOverviewPayload, PaperOverviewPayloadSerde} from "../candidate-contracts/payloads.js";
import {type AiOverviewFieldConfirmation, AiOverviewFieldConfirmationSerde} from "../candidate-review/contracts.js";
import {type PaperOverviewField, PaperOverviewFieldSerde} from "../candidate-contracts/payloads.js";
import {type AiOverviewConfirmationBatch, AiOverviewConfirmationBatchSerde} from "./contracts.js";
import {type UnitInputV1, UnitInputV1Serde} from "./unit.js";
import {type QualifiedOverviewV1, QualifiedOverviewV1Serde} from "./overview.js";
import {type FieldPlanV1, FieldPlanV1Serde} from "./field.js";
import {type UnitDecisionV1, UnitDecisionV1Serde} from "./unit.js";
import {type CandidateValidationError, CandidateValidationErrorSerde} from "../candidate-contracts.js";

export const CAPABILITY_ID = "literature.paper-confirmation";

export const CAPABILITY_VERSION = 1;

export type PaperConfirmationInputV1 =
  {readonly "kind": "request"; readonly "request": PaperConfirmationRequestV1}
  | {readonly "kind": "overviewReplay"; readonly "requestedCandidateId": string; readonly "batchCandidateId": string}
  | {readonly "kind": "overviewCandidate"; readonly "storedReviewState": string; readonly "candidate": AiCandidate; readonly "draft": AiOverviewFieldConfirmationDraft}
  | {readonly "kind": "overviewFields"; readonly "overview": PaperOverviewPayload; readonly "requestedFields": readonly (string)[]; readonly "confirmedFields": readonly (AiOverviewFieldConfirmation)[]}
  | {readonly "kind": "overviewField"; readonly "candidate": AiCandidate; readonly "overview": PaperOverviewPayload; readonly "field": PaperOverviewField}
  | {readonly "kind": "undoBatchKey"; readonly "resetKeyExists": boolean}
  | {readonly "kind": "undoReplayKey"; readonly "existingBatchId": (string | null); readonly "requestedBatchId": string; readonly "paper": boolean}
  | {readonly "kind": "resetField"; readonly "batch": AiOverviewConfirmationBatch; readonly "fieldKind": string}
  | {readonly "kind": "resetEligibility"; readonly "field": AiOverviewFieldConfirmation; readonly "existingResetId": (string | null); readonly "legacyKeyExists": boolean}
  | {readonly "kind": "resetState"; readonly "fieldActive": readonly (boolean)[]; readonly "revisionEditorKinds": readonly (string)[]}
  | {readonly "kind": "unit"; readonly "scopeKey": string; readonly "input": UnitInputV1}
  | {readonly "kind": "paperReplay"; readonly "paperId": string; readonly "requestJson": string; readonly "storedPaperId": string; readonly "storedRequestJson": string}
  | {readonly "kind": "paperExists"; readonly "exists": boolean}
  | {readonly "kind": "paperTarget"; readonly "candidate": AiCandidate; readonly "paperId": string}
  | {readonly "kind": "metadataSource"; readonly "fieldName": string; readonly "source": (readonly [boolean, string] | null)};

export const PaperConfirmationInputV1Serde: Serde<PaperConfirmationInputV1> = defineSerde<PaperConfirmationInputV1>({kind:'enum',tag:"kind",variants:[
{name:"request",shape:{kind:'struct',denyUnknown:true,fields:{
  "request": {shape: {kind: 'ref', resolve: () => PaperConfirmationRequestV1Serde.shape}}
}}},
{name:"overviewReplay",shape:{kind:'struct',denyUnknown:true,fields:{
  "requestedCandidateId": {shape: {kind: 'string'}},
  "batchCandidateId": {shape: {kind: 'string'}}
}}},
{name:"overviewCandidate",shape:{kind:'struct',denyUnknown:true,fields:{
  "storedReviewState": {shape: {kind: 'string'}},
  "candidate": {shape: {kind: 'ref', resolve: () => AiCandidateSerde.shape}},
  "draft": {shape: {kind: 'ref', resolve: () => AiOverviewFieldConfirmationDraftSerde.shape}}
}}},
{name:"overviewFields",shape:{kind:'struct',denyUnknown:true,fields:{
  "overview": {shape: {kind: 'ref', resolve: () => PaperOverviewPayloadSerde.shape}},
  "requestedFields": {shape: {kind: 'array', item: {kind: 'string'}}},
  "confirmedFields": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => AiOverviewFieldConfirmationSerde.shape}}}
}}},
{name:"overviewField",shape:{kind:'struct',denyUnknown:true,fields:{
  "candidate": {shape: {kind: 'ref', resolve: () => AiCandidateSerde.shape}},
  "overview": {shape: {kind: 'ref', resolve: () => PaperOverviewPayloadSerde.shape}},
  "field": {shape: {kind: 'ref', resolve: () => PaperOverviewFieldSerde.shape}}
}}},
{name:"undoBatchKey",shape:{kind:'struct',denyUnknown:true,fields:{
  "resetKeyExists": {shape: {kind: 'bool'}}
}}},
{name:"undoReplayKey",shape:{kind:'struct',denyUnknown:true,fields:{
  "existingBatchId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "requestedBatchId": {shape: {kind: 'string'}},
  "paper": {shape: {kind: 'bool'}}
}}},
{name:"resetField",shape:{kind:'struct',denyUnknown:true,fields:{
  "batch": {shape: {kind: 'ref', resolve: () => AiOverviewConfirmationBatchSerde.shape}},
  "fieldKind": {shape: {kind: 'string'}}
}}},
{name:"resetEligibility",shape:{kind:'struct',denyUnknown:true,fields:{
  "field": {shape: {kind: 'ref', resolve: () => AiOverviewFieldConfirmationSerde.shape}},
  "existingResetId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "legacyKeyExists": {shape: {kind: 'bool'}}
}}},
{name:"resetState",shape:{kind:'struct',denyUnknown:true,fields:{
  "fieldActive": {shape: {kind: 'array', item: {kind: 'bool'}}},
  "revisionEditorKinds": {shape: {kind: 'array', item: {kind: 'string'}}}
}}},
{name:"unit",shape:{kind:'struct',denyUnknown:true,fields:{
  "scopeKey": {shape: {kind: 'string'}},
  "input": {shape: {kind: 'ref', resolve: () => UnitInputV1Serde.shape}}
}}},
{name:"paperReplay",shape:{kind:'struct',denyUnknown:true,fields:{
  "paperId": {shape: {kind: 'string'}},
  "requestJson": {shape: {kind: 'string'}},
  "storedPaperId": {shape: {kind: 'string'}},
  "storedRequestJson": {shape: {kind: 'string'}}
}}},
{name:"paperExists",shape:{kind:'struct',denyUnknown:true,fields:{
  "exists": {shape: {kind: 'bool'}}
}}},
{name:"paperTarget",shape:{kind:'struct',denyUnknown:true,fields:{
  "candidate": {shape: {kind: 'ref', resolve: () => AiCandidateSerde.shape}},
  "paperId": {shape: {kind: 'string'}}
}}},
{name:"metadataSource",shape:{kind:'struct',denyUnknown:true,fields:{
  "fieldName": {shape: {kind: 'string'}},
  "source": {shape: {kind: 'option', item: {kind: 'tuple', items: [{kind: 'bool'}, {kind: 'string'}]}}}
}}}
]});

export type PaperConfirmationDecisionV1 =
  {readonly "kind": "request"; readonly "request": PaperConfirmationRequestV1}
  | {readonly "kind": "overviewReplay"; }
  | {readonly "kind": "overviewCandidate"; readonly "qualified": QualifiedOverviewV1}
  | {readonly "kind": "overviewFields"; readonly "fields": readonly (PaperOverviewField)[]}
  | {readonly "kind": "overviewField"; readonly "plan": FieldPlanV1}
  | {readonly "kind": "undoBatchKey"; }
  | {readonly "kind": "undoReplayKey"; }
  | {readonly "kind": "resetField"; readonly "field": AiOverviewFieldConfirmation}
  | {readonly "kind": "resetEligibility"; readonly "append": boolean}
  | {readonly "kind": "resetState"; readonly "state": string}
  | {readonly "kind": "unit"; readonly "decision": UnitDecisionV1}
  | {readonly "kind": "paperReplay"; }
  | {readonly "kind": "paperExists"; }
  | {readonly "kind": "paperTarget"; }
  | {readonly "kind": "metadataSource"; readonly "apply": boolean};

export const PaperConfirmationDecisionV1Serde: Serde<PaperConfirmationDecisionV1> = defineSerde<PaperConfirmationDecisionV1>({kind:'enum',tag:"kind",variants:[
{name:"request",shape:{kind:'struct',denyUnknown:true,fields:{
  "request": {shape: {kind: 'ref', resolve: () => PaperConfirmationRequestV1Serde.shape}}
}}},
{name:"overviewReplay",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"overviewCandidate",shape:{kind:'struct',denyUnknown:true,fields:{
  "qualified": {shape: {kind: 'ref', resolve: () => QualifiedOverviewV1Serde.shape}}
}}},
{name:"overviewFields",shape:{kind:'struct',denyUnknown:true,fields:{
  "fields": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => PaperOverviewFieldSerde.shape}}}
}}},
{name:"overviewField",shape:{kind:'struct',denyUnknown:true,fields:{
  "plan": {shape: {kind: 'ref', resolve: () => FieldPlanV1Serde.shape}}
}}},
{name:"undoBatchKey",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"undoReplayKey",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"resetField",shape:{kind:'struct',denyUnknown:true,fields:{
  "field": {shape: {kind: 'ref', resolve: () => AiOverviewFieldConfirmationSerde.shape}}
}}},
{name:"resetEligibility",shape:{kind:'struct',denyUnknown:true,fields:{
  "append": {shape: {kind: 'bool'}}
}}},
{name:"resetState",shape:{kind:'struct',denyUnknown:true,fields:{
  "state": {shape: {kind: 'string'}}
}}},
{name:"unit",shape:{kind:'struct',denyUnknown:true,fields:{
  "decision": {shape: {kind: 'ref', resolve: () => UnitDecisionV1Serde.shape}}
}}},
{name:"paperReplay",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"paperExists",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"paperTarget",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"metadataSource",shape:{kind:'struct',denyUnknown:true,fields:{
  "apply": {shape: {kind: 'bool'}}
}}}
]});

export interface PaperConfirmationWireInputV1 {
  readonly "cborBase64": string;
}

export const PaperConfirmationWireInputV1Serde: Serde<PaperConfirmationWireInputV1> = defineSerde<PaperConfirmationWireInputV1>({kind:'struct',denyUnknown:true,fields:{
  "cborBase64": {shape: {kind: 'string'}}
}});

export interface PaperConfirmationWireOutcomeV1 {
  readonly "input": PaperConfirmationWireInputV1;
  readonly "resultCborBase64": string;
}

export const PaperConfirmationWireOutcomeV1Serde: Serde<PaperConfirmationWireOutcomeV1> = defineSerde<PaperConfirmationWireOutcomeV1>({kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => PaperConfirmationWireInputV1Serde.shape}},
  "resultCborBase64": {shape: {kind: 'string'}}
}});

export type PaperConfirmationResultV1 = SerdeResult<PaperConfirmationDecisionV1, CandidateValidationError>;

export const PaperConfirmationResultV1Serde: Serde<PaperConfirmationResultV1> = defineSerde<PaperConfirmationResultV1>({kind:'enum',variants:[{name:'Ok',shape:{kind: 'ref', resolve: () => PaperConfirmationDecisionV1Serde.shape}},{name:'Err',shape:{kind: 'ref', resolve: () => CandidateValidationErrorSerde.shape}}]});


/** Original PaperConfirmationInputV1::matches_result. */
export function paperConfirmationMatchesResult(input:PaperConfirmationInputV1,result:PaperConfirmationResultV1):boolean{
 if('Err' in result)return true;const decision=result.Ok;
 if(input.kind==='unit'&&decision.kind==='unit')return unitMatchesDecision(input.input,decision.decision);
 if(input.kind==='request'&&decision.kind==='request')return input.request.kind===decision.request.kind;
 return input.kind===decision.kind&&['overviewReplay','overviewCandidate','overviewFields','overviewField','undoBatchKey','undoReplayKey','resetField','resetEligibility','resetState','unit','paperReplay','paperExists','paperTarget','metadataSource'].includes(input.kind);
}
