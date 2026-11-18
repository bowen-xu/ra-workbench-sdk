/** Migrated from packages/workbench-native-sdk/src/paper_confirmation/field.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "../json-wire.js";
import type {SerdeResult, Serde, Shape} from "../serde.js";
import {defineSerde} from "../serde.js";
import {type CandidateValidationError, CandidateValidationErrorSerde} from "../candidate-contracts.js";

export type FieldAnchorV1 =
  {readonly "kind": "existing"; readonly "id": string}
  | {readonly "kind": "quoted"; readonly "paperId": string; readonly "attachmentId": string; readonly "contentSha256": string; readonly "pageIndex": bigint; readonly "pageLabel": (string | null); readonly "quote": string; readonly "prefix": string; readonly "suffix": string};

export const FieldAnchorV1Serde: Serde<FieldAnchorV1> = defineSerde<FieldAnchorV1>({kind:'enum',tag:"kind",variants:[
{name:"existing",shape:{kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}}
}}},
{name:"quoted",shape:{kind:'struct',denyUnknown:true,fields:{
  "paperId": {shape: {kind: 'string'}},
  "attachmentId": {shape: {kind: 'string'}},
  "contentSha256": {shape: {kind: 'string'}},
  "pageIndex": {shape: {kind: 'i64'}},
  "pageLabel": {shape: {kind: 'option', item: {kind: 'string'}}},
  "quote": {shape: {kind: 'string'}},
  "prefix": {shape: {kind: 'string'}},
  "suffix": {shape: {kind: 'string'}}
}}}
]});

export interface ConfirmedFieldV1 {
  readonly "title": string;
  readonly "body": string;
  readonly "unitKind": string;
  readonly "templateField": (readonly [string, string] | null);
  readonly "decisionKind": string;
  readonly "provenanceKind": string;
  readonly "epistemicRole": string;
}

export const ConfirmedFieldV1Serde: Serde<ConfirmedFieldV1> = defineSerde<ConfirmedFieldV1>({kind:'struct',denyUnknown:true,fields:{
  "title": {shape: {kind: 'string'}},
  "body": {shape: {kind: 'string'}},
  "unitKind": {shape: {kind: 'string'}},
  "templateField": {shape: {kind: 'option', item: {kind: 'tuple', items: [{kind: 'string'}, {kind: 'string'}]}}},
  "decisionKind": {shape: {kind: 'string'}},
  "provenanceKind": {shape: {kind: 'string'}},
  "epistemicRole": {shape: {kind: 'string'}}
}});

export interface FieldPlanV1 {
  readonly "anchors": readonly (SerdeResult<FieldAnchorV1, CandidateValidationError>)[];
  readonly "unit": SerdeResult<ConfirmedFieldV1, CandidateValidationError>;
  readonly "hash": SerdeResult<string, CandidateValidationError>;
}

export const FieldPlanV1Serde: Serde<FieldPlanV1> = defineSerde<FieldPlanV1>({kind:'struct',denyUnknown:true,fields:{
  "anchors": {shape: {kind: 'array', item: {kind:'enum',variants:[{name:'Ok',shape:{kind: 'ref', resolve: () => FieldAnchorV1Serde.shape}},{name:'Err',shape:{kind: 'ref', resolve: () => CandidateValidationErrorSerde.shape}}]}}},
  "unit": {shape: {kind:'enum',variants:[{name:'Ok',shape:{kind: 'ref', resolve: () => ConfirmedFieldV1Serde.shape}},{name:'Err',shape:{kind: 'ref', resolve: () => CandidateValidationErrorSerde.shape}}]}},
  "hash": {shape: {kind:'enum',variants:[{name:'Ok',shape:{kind: 'string'}},{name:'Err',shape:{kind: 'ref', resolve: () => CandidateValidationErrorSerde.shape}}]}}
}});
