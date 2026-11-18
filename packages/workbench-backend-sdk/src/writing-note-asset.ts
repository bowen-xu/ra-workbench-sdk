/** Migrated from packages/workbench-native-sdk/src/writing_note_asset.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";

export const MAX_BYTES = 16 * 1024 * 1024;

export interface NoteAsset {
  readonly "assetId": string;
  readonly "displayName": string;
  readonly "mimeType": string;
}

export const NoteAssetSerde: Serde<NoteAsset> = defineSerde<NoteAsset>({kind:'struct',denyUnknown:false,fields:{
  "assetId": {shape: {kind: 'string'}},
  "displayName": {shape: {kind: 'string'}},
  "mimeType": {shape: {kind: 'string'}}
}});

export interface ImportInput {
  readonly "displayName": string;
  readonly "mimeType": string;
  readonly "byteSize": bigint;
}

export const ImportInputSerde: Serde<ImportInput> = defineSerde<ImportInput>({kind:'struct',denyUnknown:true,fields:{
  "displayName": {shape: {kind: 'string'}},
  "mimeType": {shape: {kind: 'string'}},
  "byteSize": {shape: {kind: 'u64'}}
}});

export type Rejection =
  "tooLarge"
  | "invalidPath"
  | "invalidManuscript";

export const RejectionSerde: Serde<Rejection> = defineSerde<Rejection>({kind:'enum',variants:[
{name:"tooLarge",shape:{kind:'unit'},unit:true},
{name:"invalidPath",shape:{kind:'unit'},unit:true},
{name:"invalidManuscript",shape:{kind:'unit'},unit:true}
]});

export type Decision =
  {readonly "kind": "validated"}
  | {readonly "kind": "rejected"; readonly "reason": Rejection};

export const DecisionSerde: Serde<Decision> = defineSerde<Decision>({kind:'enum',tag:"kind",variants:[
{name:"validated",shape:{kind:'unit'},unit:true},
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "reason": {shape: {kind: 'ref', resolve: () => RejectionSerde.shape}}
}}}
]});


export function rejectionCode(value: Rejection): string {
  return value === 'tooLarge' ? 'compile_process_error' : 'invalid_input';
}


/** Original thiserror Display messages, without platform ownership. */
export function rejectionMessage(value:Rejection):string{
 if(value==="tooLarge")return "附件超过 16 MiB 限制";
 if(value==="invalidPath")return "稿件路径无效";
 if(value==="invalidManuscript")return "稿件信息无效";
 throw new Error('invalid Rejection');
}
