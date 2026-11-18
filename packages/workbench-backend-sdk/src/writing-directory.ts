import {rejectionCode as projectRejectionCode,rejectionMessage as projectRejectionMessage} from './writing-project/operations.js';
/** Migrated from packages/workbench-native-sdk/src/writing_directory.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";
import {type Rejection, RejectionSerde} from "./writing-project/operations.js";
import {type DataRows, DataRowsSerde} from "./data.js";
import {type Manuscript, ManuscriptSerde} from "./writing-project.js";
import {type WritingSessionDraft, WritingSessionDraftSerde} from "./writing-project.js";
import {type Metadata, MetadataSerde} from "./writing-project/operations.js";

export type DirectoryRequest =
  {readonly "kind": "rename"; readonly "manuscriptId": string; readonly "fromPath": string; readonly "toPath": string}
  | {readonly "kind": "delete"; readonly "manuscriptId": string; readonly "relativePath": string};

export const DirectoryRequestSerde: Serde<DirectoryRequest> = defineSerde<DirectoryRequest>({kind:'enum',tag:"kind",variants:[
{name:"rename",shape:{kind:'struct',denyUnknown:true,fields:{
  "manuscriptId": {shape: {kind: 'string'}},
  "fromPath": {shape: {kind: 'string'}},
  "toPath": {shape: {kind: 'string'}}
}}},
{name:"delete",shape:{kind:'struct',denyUnknown:true,fields:{
  "manuscriptId": {shape: {kind: 'string'}},
  "relativePath": {shape: {kind: 'string'}}
}}}
]});

export type DirectoryRejection =
  {readonly "kind": "domain"; readonly "reason": Rejection}
  | {readonly "kind": "storedJson"; readonly "message": string}
  | {readonly "kind": "inputInvalid"; readonly "message": string};

export const DirectoryRejectionSerde: Serde<DirectoryRejection> = defineSerde<DirectoryRejection>({kind:'enum',tag:"kind",variants:[
{name:"domain",shape:{kind:'struct',denyUnknown:true,fields:{
  "reason": {shape: {kind: 'ref', resolve: () => RejectionSerde.shape}}
}}},
{name:"storedJson",shape:{kind:'struct',denyUnknown:true,fields:{
  "message": {shape: {kind: 'string'}}
}}},
{name:"inputInvalid",shape:{kind:'struct',denyUnknown:true,fields:{
  "message": {shape: {kind: 'string'}}
}}}
]});

export type DirectoryStage<T> =
  {readonly "state": "unavailable"}
  | {readonly "state": "rejected"; readonly "reason": DirectoryRejection}
  | {readonly "state": "ready"; readonly "value": T};

export function DirectoryStageSerde<T>(TShape: Shape): Serde<DirectoryStage<T>> {
  return defineSerde<DirectoryStage<T>>({kind:'enum',tag:"state",variants:[
{name:"unavailable",shape:{kind:'unit'},unit:true},
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "reason": {shape: {kind: 'ref', resolve: () => DirectoryRejectionSerde.shape}}
}}},
{name:"ready",shape:{kind:'struct',denyUnknown:true,fields:{
  "value": {shape: TShape}
}}}
]});
}

export type DirectoryInput =
  {readonly "phase": "preflight"; readonly "request": DirectoryRequest; readonly "manuscript": (DataRows | null); readonly "files": (DataRows | null)}
  | {readonly "phase": "relations"; readonly "request": DirectoryRequest; readonly "manuscript": (DataRows | null); readonly "files": (DataRows | null); readonly "drafts": (DataRows | null); readonly "session": (DataRows | null)};

export const DirectoryInputSerde: Serde<DirectoryInput> = defineSerde<DirectoryInput>({kind:'enum',tag:"phase",variants:[
{name:"preflight",shape:{kind:'struct',denyUnknown:true,fields:{
  "request": {shape: {kind: 'ref', resolve: () => DirectoryRequestSerde.shape}},
  "manuscript": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => DataRowsSerde.shape}}, required: true},
  "files": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => DataRowsSerde.shape}}, required: true}
}}},
{name:"relations",shape:{kind:'struct',denyUnknown:true,fields:{
  "request": {shape: {kind: 'ref', resolve: () => DirectoryRequestSerde.shape}},
  "manuscript": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => DataRowsSerde.shape}}, required: true},
  "files": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => DataRowsSerde.shape}}, required: true},
  "drafts": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => DataRowsSerde.shape}}, required: true},
  "session": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => DataRowsSerde.shape}}, required: true}
}}}
]});

export interface DirectoryPathChange {
  readonly "path": string;
  readonly "target": (string | null);
  readonly "rejection": (Rejection | null);
}

export const DirectoryPathChangeSerde: Serde<DirectoryPathChange> = defineSerde<DirectoryPathChange>({kind:'struct',denyUnknown:true,fields:{
  "path": {shape: {kind: 'string'}},
  "target": {shape: {kind: 'option', item: {kind: 'string'}}, required: true},
  "rejection": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => RejectionSerde.shape}}, required: true}
}});

export interface DirectoryPlan {
  readonly "paths": DirectoryStage<null>;
  readonly "manuscript": DirectoryStage<Manuscript>;
  readonly "files": DirectoryStage<readonly (DirectoryPathChange)[]>;
  readonly "drafts": DirectoryStage<readonly (DirectoryPathChange)[]>;
  readonly "session": DirectoryStage<(WritingSessionDraft | null)>;
  readonly "metadata": DirectoryStage<(Metadata | null)>;
  readonly "onUnindexedFile": Rejection;
}

export const DirectoryPlanSerde: Serde<DirectoryPlan> = defineSerde<DirectoryPlan>({kind:'struct',denyUnknown:true,fields:{
  "paths": {shape: {kind: 'ref', resolve: () => DirectoryStageSerde({kind: 'unit'}).shape}},
  "manuscript": {shape: {kind: 'ref', resolve: () => DirectoryStageSerde({kind: 'ref', resolve: () => ManuscriptSerde.shape}).shape}},
  "files": {shape: {kind: 'ref', resolve: () => DirectoryStageSerde({kind: 'array', item: {kind: 'ref', resolve: () => DirectoryPathChangeSerde.shape}}).shape}},
  "drafts": {shape: {kind: 'ref', resolve: () => DirectoryStageSerde({kind: 'array', item: {kind: 'ref', resolve: () => DirectoryPathChangeSerde.shape}}).shape}},
  "session": {shape: {kind: 'ref', resolve: () => DirectoryStageSerde({kind: 'option', item: {kind: 'ref', resolve: () => WritingSessionDraftSerde.shape}}).shape}},
  "metadata": {shape: {kind: 'ref', resolve: () => DirectoryStageSerde({kind: 'option', item: {kind: 'ref', resolve: () => MetadataSerde.shape}}).shape}},
  "onUnindexedFile": {shape: {kind: 'ref', resolve: () => RejectionSerde.shape}}
}});

export type DirectoryDecision =
  {readonly "phase": "preflight"; readonly "manuscript": DirectoryStage<null>; readonly "files": DirectoryStage<null>}
  | {readonly "phase": "relations"; readonly "plan": DirectoryPlan};

export const DirectoryDecisionSerde: Serde<DirectoryDecision> = defineSerde<DirectoryDecision>({kind:'enum',tag:"phase",variants:[
{name:"preflight",shape:{kind:'struct',denyUnknown:true,fields:{
  "manuscript": {shape: {kind: 'ref', resolve: () => DirectoryStageSerde({kind: 'unit'}).shape}},
  "files": {shape: {kind: 'ref', resolve: () => DirectoryStageSerde({kind: 'unit'}).shape}}
}}},
{name:"relations",shape:{kind:'struct',denyUnknown:true,fields:{
  "plan": {shape: {kind: 'ref', resolve: () => DirectoryPlanSerde.shape}}
}}}
]});


export function directoryRequestManuscriptId(value: DirectoryRequest): string { return value.manuscriptId; }
export function directoryRequestSource(value: DirectoryRequest): string {
  return value.kind === 'rename' ? value.fromPath : value.relativePath;
}


/** Original DirectoryRejection code/Display forwarding. */
export function directoryRejectionCode(value:DirectoryRejection):string{
 return value.kind==='domain'?projectRejectionCode(value.reason):value.kind==='storedJson'?'storage_error':'plugin_host_input_invalid';
}
export function directoryRejectionMessage(value:DirectoryRejection):string{
 return value.kind==='domain'?projectRejectionMessage(value.reason):value.message;
}
