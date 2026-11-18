import {type Rejection as ProjectRejection, RejectionSerde as ProjectRejectionSerde} from '../writing-project.js';
import {bibliographyErrorMessage} from '../writing-bibliography.js';
import {rejectionMessage as projectRejectionMessage} from '../writing-project/operations.js';
/** Migrated from packages/workbench-native-sdk/src/writing_bibliography/rekey.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "../json-wire.js";
import type {SerdeResult, Serde, Shape} from "../serde.js";
import {defineSerde} from "../serde.js";
import {type ManuscriptFileContent, ManuscriptFileContentSerde} from "../writing-project.js";
import {type CheckpointRecord, CheckpointRecordSerde} from "../writing-checkpoint.js";
import {type BibliographyError, BibliographyErrorSerde} from "../writing-bibliography.js";
import {type ProjectBibliographyEntry, ProjectBibliographyEntrySerde} from "../writing-bibliography.js";
import {type DocumentCheckpoint, DocumentCheckpointSerde} from "../writing-checkpoint.js";

export interface Assignment {
  readonly "referenceId": string;
  readonly "baseKey": string;
  readonly "from": string;
  readonly "to": string;
}

export const AssignmentSerde: Serde<Assignment> = defineSerde<Assignment>({kind:'struct',denyUnknown:true,fields:{
  "referenceId": {shape: {kind: 'string'}},
  "baseKey": {shape: {kind: 'string'}},
  "from": {shape: {kind: 'string'}},
  "to": {shape: {kind: 'string'}}
}});

export interface Migration {
  readonly "assignments": readonly (Assignment)[];
  readonly "files": readonly (ManuscriptFileContent)[];
  readonly "checkpoints": readonly (CheckpointRecord)[];
}

export const MigrationSerde: Serde<Migration> = defineSerde<Migration>({kind:'struct',denyUnknown:false,fields:{
  "assignments": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => AssignmentSerde.shape}}},
  "files": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => ManuscriptFileContentSerde.shape}}},
  "checkpoints": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => CheckpointRecordSerde.shape}}}
}});

export type Rejection =
  {readonly "kind": "bibliography"; readonly "cause": BibliographyError}
  | {readonly "kind": "project"; readonly "cause": ProjectRejection}
  | {readonly "kind": "citationSourceNotFound"};

export const RejectionSerde: Serde<Rejection> = defineSerde<Rejection>({kind:'enum',tag:"kind",content:"cause",variants:[
{name:"bibliography",shape:{kind: 'ref', resolve: () => BibliographyErrorSerde.shape}},
{name:"project",shape:{kind: 'ref', resolve: () => ProjectRejectionSerde.shape}},
{name:"citationSourceNotFound",shape:{kind:'unit'},unit:true}
]});

export type Input =
  {readonly "phase": "mapping"; readonly "assignments": readonly (Assignment)[]; readonly "entries": readonly (ProjectBibliographyEntry)[]}
  | {readonly "phase": "source"; readonly "source": string; readonly "mapping": Readonly<Record<string, string>>}
  | {readonly "phase": "checkpoint"; readonly "manuscriptId": string; readonly "relativePath": string; readonly "text": string; readonly "actualSha256": string; readonly "next": string; readonly "mapping": Readonly<Record<string, string>>; readonly "record": (CheckpointRecord | null)}
  | {readonly "phase": "temporaryOwners"; readonly "keys": readonly (readonly [string, string])[]; readonly "mapping": Readonly<Record<string, string>>}
  | {readonly "phase": "canonical"; readonly "key": string; readonly "source": string; readonly "mapping": Readonly<Record<string, string>>};

export const InputSerde: Serde<Input> = defineSerde<Input>({kind:'enum',tag:"phase",variants:[
{name:"mapping",shape:{kind:'struct',denyUnknown:true,fields:{
  "assignments": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => AssignmentSerde.shape}}},
  "entries": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => ProjectBibliographyEntrySerde.shape}}}
}}},
{name:"source",shape:{kind:'struct',denyUnknown:true,fields:{
  "source": {shape: {kind: 'string'}},
  "mapping": {shape: {kind: 'map', item: {kind: 'string'}}}
}}},
{name:"checkpoint",shape:{kind:'struct',denyUnknown:true,fields:{
  "manuscriptId": {shape: {kind: 'string'}},
  "relativePath": {shape: {kind: 'string'}},
  "text": {shape: {kind: 'string'}},
  "actualSha256": {shape: {kind: 'string'}},
  "next": {shape: {kind: 'string'}},
  "mapping": {shape: {kind: 'map', item: {kind: 'string'}}},
  "record": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => CheckpointRecordSerde.shape}}, required: true}
}}},
{name:"temporaryOwners",shape:{kind:'struct',denyUnknown:true,fields:{
  "keys": {shape: {kind: 'array', item: {kind: 'tuple', items: [{kind: 'string'}, {kind: 'string'}]}}},
  "mapping": {shape: {kind: 'map', item: {kind: 'string'}}}
}}},
{name:"canonical",shape:{kind:'struct',denyUnknown:true,fields:{
  "key": {shape: {kind: 'string'}},
  "source": {shape: {kind: 'string'}},
  "mapping": {shape: {kind: 'map', item: {kind: 'string'}}}
}}}
]});

export type Decision =
  {readonly "kind": "mapping"; readonly "mapping": Readonly<Record<string, string>>}
  | {readonly "kind": "source"; readonly "text": string}
  | {readonly "kind": "checkpoint"; readonly "checkpoint": (DocumentCheckpoint | null)}
  | {readonly "kind": "temporaryOwners"; readonly "owners": readonly (string)[]}
  | {readonly "kind": "canonical"; readonly "key": string; readonly "text": string}
  | {readonly "kind": "rejected"; readonly "reason": Rejection};

export const DecisionSerde: Serde<Decision> = defineSerde<Decision>({kind:'enum',tag:"kind",variants:[
{name:"mapping",shape:{kind:'struct',denyUnknown:true,fields:{
  "mapping": {shape: {kind: 'map', item: {kind: 'string'}}}
}}},
{name:"source",shape:{kind:'struct',denyUnknown:true,fields:{
  "text": {shape: {kind: 'string'}}
}}},
{name:"checkpoint",shape:{kind:'struct',denyUnknown:true,fields:{
  "checkpoint": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => DocumentCheckpointSerde.shape}}, required: true}
}}},
{name:"temporaryOwners",shape:{kind:'struct',denyUnknown:true,fields:{
  "owners": {shape: {kind: 'array', item: {kind: 'string'}}}
}}},
{name:"canonical",shape:{kind:'struct',denyUnknown:true,fields:{
  "key": {shape: {kind: 'string'}},
  "text": {shape: {kind: 'string'}}
}}},
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "reason": {shape: {kind: 'ref', resolve: () => RejectionSerde.shape}}
}}}
]});


/** Original thiserror Display messages, without platform ownership. */
export function rejectionMessage(value:Rejection):string{
 if(value["kind"]==="bibliography")return bibliographyErrorMessage(value["cause"]);
 if(value["kind"]==="project")return projectRejectionMessage(value["cause"]);
 if(value["kind"]==="citationSourceNotFound")return "引用来源不存在或已移入回收站";
 throw new Error('invalid Rejection');
}
