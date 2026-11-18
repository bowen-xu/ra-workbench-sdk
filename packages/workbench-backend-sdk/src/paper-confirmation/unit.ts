import type {JsonOption} from '../binary-serde.js';
/** Migrated from packages/workbench-native-sdk/src/paper_confirmation/unit.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "../json-wire.js";
import type {SerdeResult, Serde, Shape} from "../serde.js";
import {defineSerde} from "../serde.js";

export type UnitInputV1 =
  {readonly "kind": "validate"; readonly "title": string; readonly "body": string; readonly "unitKind": string; readonly "provenanceKind": string; readonly "epistemicRole": string; readonly "anchorCount": bigint}
  | {readonly "kind": "revision"; readonly "previousSnapshot": JsonOption; readonly "currentRevision": (bigint | null); readonly "expectedRevision": bigint}
  | {readonly "kind": "restore"; readonly "snapshot": JsonValue};

export const UnitInputV1Serde: Serde<UnitInputV1> = defineSerde<UnitInputV1>({kind:'enum',tag:"kind",variants:[
{name:"validate",shape:{kind:'struct',denyUnknown:true,fields:{
  "title": {shape: {kind: 'string'}},
  "body": {shape: {kind: 'string'}},
  "unitKind": {shape: {kind: 'string'}},
  "provenanceKind": {shape: {kind: 'string'}},
  "epistemicRole": {shape: {kind: 'string'}},
  "anchorCount": {shape: {kind: 'usize'}}
}}},
{name:"revision",shape:{kind:'struct',denyUnknown:true,fields:{
  "previousSnapshot": {shape: {kind:'jsonOption',binaryTagged:false}},
  "currentRevision": {shape: {kind: 'option', item: {kind: 'i64'}}},
  "expectedRevision": {shape: {kind: 'i64'}}
}}},
{name:"restore",shape:{kind:'struct',denyUnknown:true,fields:{
  "snapshot": {shape: {kind: 'json'}}
}}}
]});

export type UnitProblemV1 =
  {readonly "kind": "invalidInput"; readonly "message": string}
  | {readonly "kind": "notFound"; }
  | {readonly "kind": "revisionConflict"; readonly "currentRevision": bigint};

export const UnitProblemV1Serde: Serde<UnitProblemV1> = defineSerde<UnitProblemV1>({kind:'enum',tag:"kind",variants:[
{name:"invalidInput",shape:{kind:'struct',denyUnknown:true,fields:{
  "message": {shape: {kind: 'string'}}
}}},
{name:"notFound",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"revisionConflict",shape:{kind:'struct',denyUnknown:true,fields:{
  "currentRevision": {shape: {kind: 'i64'}}
}}}
]});

export interface RestoredUnitV1 {
  readonly "projectId": (string | null);
  readonly "paperId": (string | null);
  readonly "unitKind": string;
  readonly "title": string;
  readonly "body": string;
  readonly "provenanceKind": string;
  readonly "epistemicRole": string;
}

export const RestoredUnitV1Serde: Serde<RestoredUnitV1> = defineSerde<RestoredUnitV1>({kind:'struct',denyUnknown:true,fields:{
  "projectId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "paperId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "unitKind": {shape: {kind: 'string'}},
  "title": {shape: {kind: 'string'}},
  "body": {shape: {kind: 'string'}},
  "provenanceKind": {shape: {kind: 'string'}},
  "epistemicRole": {shape: {kind: 'string'}}
}});

export interface RestoredEvidenceV1 {
  readonly "anchorId": string;
  readonly "stance": string;
  readonly "rationale": string;
}

export const RestoredEvidenceV1Serde: Serde<RestoredEvidenceV1> = defineSerde<RestoredEvidenceV1>({kind:'struct',denyUnknown:true,fields:{
  "anchorId": {shape: {kind: 'string'}},
  "stance": {shape: {kind: 'string'}},
  "rationale": {shape: {kind: 'string'}}
}});

export type UnitDecisionV1 =
  {readonly "kind": "validated"; readonly "rejection": (UnitProblemV1 | null)}
  | {readonly "kind": "revision"; readonly "result": SerdeResult<bigint, UnitProblemV1>}
  | {readonly "kind": "restore"; readonly "header": SerdeResult<RestoredUnitV1, UnitProblemV1>; readonly "links": SerdeResult<readonly (SerdeResult<RestoredEvidenceV1, UnitProblemV1>)[], UnitProblemV1>};

export const UnitDecisionV1Serde: Serde<UnitDecisionV1> = defineSerde<UnitDecisionV1>({kind:'enum',tag:"kind",variants:[
{name:"validated",shape:{kind:'struct',denyUnknown:true,fields:{
  "rejection": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => UnitProblemV1Serde.shape}}}
}}},
{name:"revision",shape:{kind:'struct',denyUnknown:true,fields:{
  "result": {shape: {kind:'enum',variants:[{name:'Ok',shape:{kind: 'i64'}},{name:'Err',shape:{kind: 'ref', resolve: () => UnitProblemV1Serde.shape}}]}}
}}},
{name:"restore",shape:{kind:'struct',denyUnknown:true,fields:{
  "header": {shape: {kind:'enum',variants:[{name:'Ok',shape:{kind: 'ref', resolve: () => RestoredUnitV1Serde.shape}},{name:'Err',shape:{kind: 'ref', resolve: () => UnitProblemV1Serde.shape}}]}},
  "links": {shape: {kind:'enum',variants:[{name:'Ok',shape:{kind: 'array', item: {kind:'enum',variants:[{name:'Ok',shape:{kind: 'ref', resolve: () => RestoredEvidenceV1Serde.shape}},{name:'Err',shape:{kind: 'ref', resolve: () => UnitProblemV1Serde.shape}}]}}},{name:'Err',shape:{kind: 'ref', resolve: () => UnitProblemV1Serde.shape}}]}}
}}}
]});


export function unitMatchesDecision(input:UnitInputV1,decision:UnitDecisionV1):boolean{
 return (input.kind==='validate'&&decision.kind==='validated')||(input.kind==='revision'&&decision.kind==='revision')||(input.kind==='restore'&&decision.kind==='restore');
}
