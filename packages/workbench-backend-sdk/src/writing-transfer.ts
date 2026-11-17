/** Migrated from packages/workbench-native-sdk/src/writing_transfer.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";

export type RejectionCode =
  "invalid_input"
  | "file_too_large"
  | "unsafe_path"
  | "storage_error";

export const RejectionCodeSerde = defineSerde<RejectionCode>({kind:'enum',variants:[
{name:"invalid_input",shape:{kind:'unit'},unit:true},
{name:"file_too_large",shape:{kind:'unit'},unit:true},
{name:"unsafe_path",shape:{kind:'unit'},unit:true},
{name:"storage_error",shape:{kind:'unit'},unit:true}
]});

export interface SourceInspection {
  readonly "files": readonly (string)[];
  readonly "byteSize": bigint;
  readonly "rootCandidates": readonly (string)[];
}

export const SourceInspectionSerde = defineSerde<SourceInspection>({kind:'struct',denyUnknown:true,fields:{
  "files": {shape: {kind: 'array', item: {kind: 'string'}}},
  "byteSize": {shape: {kind: 'u64'}},
  "rootCandidates": {shape: {kind: 'array', item: {kind: 'string'}}}
}});

export interface ZipEntry {
  readonly "archiveIndex": bigint;
  readonly "relativePath": string;
  readonly "byteSize": bigint;
}

export const ZipEntrySerde = defineSerde<ZipEntry>({kind:'struct',denyUnknown:true,fields:{
  "archiveIndex": {shape: {kind: 'usize'}},
  "relativePath": {shape: {kind: 'string'}},
  "byteSize": {shape: {kind: 'u64'}}
}});

export interface ZipHeader {
  readonly "name": string;
  readonly "size": bigint;
  readonly "compressedSize": bigint;
  readonly "crc32": number;
  readonly "isDir": boolean;
  readonly "isFile": boolean;
  readonly "isSymlink": boolean;
  readonly "encrypted": boolean;
}

export const ZipHeaderSerde = defineSerde<ZipHeader>({kind:'struct',denyUnknown:true,fields:{
  "name": {shape: {kind: 'string'}},
  "size": {shape: {kind: 'u64'}},
  "compressedSize": {shape: {kind: 'u64'}},
  "crc32": {shape: {kind: 'u32'}},
  "isDir": {shape: {kind: 'bool'}},
  "isFile": {shape: {kind: 'bool'}},
  "isSymlink": {shape: {kind: 'bool'}},
  "encrypted": {shape: {kind: 'bool'}}
}});

export type Input =
  {readonly "kind": "inspectImport"; readonly "sourcePath": string}
  | {readonly "kind": "inspectExport"; readonly "directory": string}
  | {readonly "kind": "discoverRoots"; readonly "directory": string; readonly "files": readonly (string)[]}
  | {readonly "kind": "selectRoot"; readonly "candidates": readonly (string)[]; readonly "requested": (string | null)}
  | {readonly "kind": "duplicateTitle"; readonly "title": string};

export const InputSerde = defineSerde<Input>({kind:'enum',tag:"kind",variants:[
{name:"inspectImport",shape:{kind:'struct',denyUnknown:true,fields:{
  "sourcePath": {shape: {kind: 'string'}}
}}},
{name:"inspectExport",shape:{kind:'struct',denyUnknown:true,fields:{
  "directory": {shape: {kind: 'string'}}
}}},
{name:"discoverRoots",shape:{kind:'struct',denyUnknown:true,fields:{
  "directory": {shape: {kind: 'string'}},
  "files": {shape: {kind: 'array', item: {kind: 'string'}}}
}}},
{name:"selectRoot",shape:{kind:'struct',denyUnknown:true,fields:{
  "candidates": {shape: {kind: 'array', item: {kind: 'string'}}},
  "requested": {shape: {kind: 'option', item: {kind: 'string'}}}
}}},
{name:"duplicateTitle",shape:{kind:'struct',denyUnknown:true,fields:{
  "title": {shape: {kind: 'string'}}
}}}
]});

export type Decision =
  {readonly "kind": "directory"; readonly "inspection": SourceInspection}
  | {readonly "kind": "zip"; readonly "entries": readonly (ZipEntry)[]; readonly "headers": readonly (ZipHeader)[]}
  | {readonly "kind": "files"; readonly "files": readonly (string)[]}
  | {readonly "kind": "roots"; readonly "candidates": readonly (string)[]}
  | {readonly "kind": "root"; readonly "relativePath": string}
  | {readonly "kind": "title"; readonly "title": string}
  | {readonly "kind": "rejected"; readonly "code": RejectionCode; readonly "message": string};

export const DecisionSerde = defineSerde<Decision>({kind:'enum',tag:"kind",variants:[
{name:"directory",shape:{kind:'struct',denyUnknown:true,fields:{
  "inspection": {shape: {kind: 'ref', resolve: () => SourceInspectionSerde.shape}}
}}},
{name:"zip",shape:{kind:'struct',denyUnknown:true,fields:{
  "entries": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => ZipEntrySerde.shape}}},
  "headers": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => ZipHeaderSerde.shape}}}
}}},
{name:"files",shape:{kind:'struct',denyUnknown:true,fields:{
  "files": {shape: {kind: 'array', item: {kind: 'string'}}}
}}},
{name:"roots",shape:{kind:'struct',denyUnknown:true,fields:{
  "candidates": {shape: {kind: 'array', item: {kind: 'string'}}}
}}},
{name:"root",shape:{kind:'struct',denyUnknown:true,fields:{
  "relativePath": {shape: {kind: 'string'}}
}}},
{name:"title",shape:{kind:'struct',denyUnknown:true,fields:{
  "title": {shape: {kind: 'string'}}
}}},
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "code": {shape: {kind: 'ref', resolve: () => RejectionCodeSerde.shape}},
  "message": {shape: {kind: 'string'}}
}}}
]});


export function rejectionCodeAsString(value: RejectionCode): string {
  return ({invalidInput:'invalid_input',fileTooLarge:'file_too_large',unsafePath:'unsafe_path',storageError:'storage_error'} as const)[value];
}

/** Original RejectionCode::as_str literal mapping. */
export function rejectionCodeAsStr(value: RejectionCode): string {
  if (value === "invalid_input") return "invalid_input";
  if (value === "file_too_large") return "file_too_large";
  if (value === "unsafe_path") return "unsafe_path";
  if (value === "storage_error") return "storage_error";
  throw new Error('invalid RejectionCode');
}
