import type {DataValue} from './data.js';
/** Migrated from packages/workbench-native-sdk/src/duplicate_review.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";

export const CAPABILITY_ID = "literature.duplicate-review";

export const CAPABILITY_VERSION = 1;


export class InvalidF64Bits extends Error {constructor(){super('invalid f64 wire bits');this.name='InvalidF64Bits';}}
export class F64BitsV1 {
 private constructor(private readonly value:string){}
 static fromF64(value:number):F64BitsV1{const buffer=new ArrayBuffer(8);const view=new DataView(buffer);view.setFloat64(0,value,false);return new F64BitsV1(view.getBigUint64(0,false).toString(16).padStart(16,'0'));}
 static parse(value:string):F64BitsV1{if(value.length!==16||!/^[0-9a-f]{16}$/u.test(value))throw new InvalidF64Bits();return new F64BitsV1(value);}
 asString():string{return this.value;}
 toF64():number{const view=new DataView(new ArrayBuffer(8));view.setBigUint64(0,BigInt('0x'+this.value),false);return view.getFloat64(0,false);}
}
export const F64BitsV1Serde: Serde<F64BitsV1> = defineSerde<F64BitsV1>({kind:'transform',shape:{kind:'string'},decode:value=>F64BitsV1.parse(value as string),encode:value=>(value as F64BitsV1).asString()});

export interface DuplicateCandidate {
  readonly "id": string;
  readonly "leftItemId": string;
  readonly "leftTitle": string;
  readonly "rightItemId": string;
  readonly "rightTitle": string;
  readonly "reason": string;
  readonly "confidence": number;
}

export const DuplicateCandidateSerde: Serde<DuplicateCandidate> = defineSerde<DuplicateCandidate>({kind:'struct',denyUnknown:false,fields:{
  "id": {shape: {kind: 'string'}},
  "leftItemId": {shape: {kind: 'string'}},
  "leftTitle": {shape: {kind: 'string'}},
  "rightItemId": {shape: {kind: 'string'}},
  "rightTitle": {shape: {kind: 'string'}},
  "reason": {shape: {kind: 'string'}},
  "confidence": {shape: {kind: 'f64'}}
}});

export interface DuplicateCandidateBitsV1 {
  readonly "id": string;
  readonly "leftItemId": string;
  readonly "leftTitle": string;
  readonly "rightItemId": string;
  readonly "rightTitle": string;
  readonly "reason": string;
  readonly "confidenceBits": F64BitsV1;
}

export const DuplicateCandidateBitsV1Serde: Serde<DuplicateCandidateBitsV1> = defineSerde<DuplicateCandidateBitsV1>({kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "leftItemId": {shape: {kind: 'string'}},
  "leftTitle": {shape: {kind: 'string'}},
  "rightItemId": {shape: {kind: 'string'}},
  "rightTitle": {shape: {kind: 'string'}},
  "reason": {shape: {kind: 'string'}},
  "confidenceBits": {shape: {kind: 'ref', resolve: () => F64BitsV1Serde.shape}}
}});

export interface MergeOperation {
  readonly "id": string;
  readonly "survivorItemId": string;
  readonly "survivorTitle": string;
  readonly "mergedItemId": string;
  readonly "mergedTitle": string;
  readonly "state": string;
  readonly "createdAt": string;
}

export const MergeOperationSerde: Serde<MergeOperation> = defineSerde<MergeOperation>({kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "survivorItemId": {shape: {kind: 'string'}},
  "survivorTitle": {shape: {kind: 'string'}},
  "mergedItemId": {shape: {kind: 'string'}},
  "mergedTitle": {shape: {kind: 'string'}},
  "state": {shape: {kind: 'string'}},
  "createdAt": {shape: {kind: 'string'}}
}});

export interface DuplicateDecisionRequestV1 {
  readonly "candidateId": string;
  readonly "decision": string;
}

export const DuplicateDecisionRequestV1Serde: Serde<DuplicateDecisionRequestV1> = defineSerde<DuplicateDecisionRequestV1>({kind:'struct',denyUnknown:true,fields:{
  "candidateId": {shape: {kind: 'string'}},
  "decision": {shape: {kind: 'string'}}
}});

export interface FinishDuplicateDecisionInputV1 {
  readonly "request": DuplicateDecisionRequestV1;
  readonly "affectedRows": bigint;
}

export const FinishDuplicateDecisionInputV1Serde: Serde<FinishDuplicateDecisionInputV1> = defineSerde<FinishDuplicateDecisionInputV1>({kind:'struct',denyUnknown:true,fields:{
  "request": {shape: {kind: 'ref', resolve: () => DuplicateDecisionRequestV1Serde.shape}},
  "affectedRows": {shape: {kind: 'u64'}}
}});

export type DuplicateRejectionCodeV1 =
  "invalid_input"
  | "not_found";

export const DuplicateRejectionCodeV1Serde: Serde<DuplicateRejectionCodeV1> = defineSerde<DuplicateRejectionCodeV1>({kind:'enum',variants:[
{name:"invalid_input",shape:{kind:'unit'},unit:true},
{name:"not_found",shape:{kind:'unit'},unit:true}
]});

export interface DuplicateRejectionV1 {
  readonly "code": DuplicateRejectionCodeV1;
  readonly "message": string;
}

export const DuplicateRejectionV1Serde: Serde<DuplicateRejectionV1> = defineSerde<DuplicateRejectionV1>({kind:'struct',denyUnknown:true,fields:{
  "code": {shape: {kind: 'ref', resolve: () => DuplicateRejectionCodeV1Serde.shape}},
  "message": {shape: {kind: 'string'}}
}});

export type DuplicateDecisionPreparationV1 =
  {readonly "kind": "ready"; readonly "request": DuplicateDecisionRequestV1}
  | {readonly "kind": "rejected"; readonly "error": DuplicateRejectionV1};

export const DuplicateDecisionPreparationV1Serde: Serde<DuplicateDecisionPreparationV1> = defineSerde<DuplicateDecisionPreparationV1>({kind:'enum',tag:"kind",variants:[
{name:"ready",shape:{kind:'struct',denyUnknown:true,fields:{
  "request": {shape: {kind: 'ref', resolve: () => DuplicateDecisionRequestV1Serde.shape}}
}}},
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "error": {shape: {kind: 'ref', resolve: () => DuplicateRejectionV1Serde.shape}}
}}}
]});

export type DuplicateDecisionCompletionV1 =
  {readonly "kind": "applied"; }
  | {readonly "kind": "rejected"; readonly "error": DuplicateRejectionV1};

export const DuplicateDecisionCompletionV1Serde: Serde<DuplicateDecisionCompletionV1> = defineSerde<DuplicateDecisionCompletionV1>({kind:'enum',tag:"kind",variants:[
{name:"applied",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "error": {shape: {kind: 'ref', resolve: () => DuplicateRejectionV1Serde.shape}}
}}}
]});

/** Original DuplicateRejectionCodeV1::as_str literal mapping. */
export function duplicateRejectionCodeV1AsStr(value: DuplicateRejectionCodeV1): string {
  if (value === "invalid_input") return "invalid_input";
  if (value === "not_found") return "not_found";
  throw new Error('invalid DuplicateRejectionCodeV1');
}

export function duplicateCandidateBitsToRow(value:DuplicateCandidateBitsV1):readonly DataValue[]{
 return [value.id,value.leftItemId,value.leftTitle,value.rightItemId,value.rightTitle,value.reason,value.confidenceBits.asString()].map(value=>({kind:'text',value}));
}
export function duplicateCandidateBitsIntoPublic(value:DuplicateCandidateBitsV1):DuplicateCandidate{
 return {id:value.id,leftItemId:value.leftItemId,leftTitle:value.leftTitle,rightItemId:value.rightItemId,rightTitle:value.rightTitle,reason:value.reason,confidence:value.confidenceBits.toF64()};
}
export function mergeOperationToRow(value:MergeOperation):readonly DataValue[]{
 return [value.id,value.survivorItemId,value.survivorTitle,value.mergedItemId,value.mergedTitle,value.state,value.createdAt].map(value=>({kind:'text',value}));
}
