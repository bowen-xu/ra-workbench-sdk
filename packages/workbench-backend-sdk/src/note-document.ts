/** Migrated from packages/workbench-native-sdk/src/note_document.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";

export interface NoteDocument {
  readonly "schemaVersion": bigint;
  readonly "pageId": string;
  readonly "title": (string | null);
  readonly "blocks": readonly (NoteDocumentBlock)[];
}

export const NoteDocumentSerde: Serde<NoteDocument> = defineSerde<NoteDocument>({kind:'struct',denyUnknown:false,fields:{
  "schemaVersion": {shape: {kind: 'i64'}},
  "pageId": {shape: {kind: 'string'}},
  "title": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true, default: null},
  "blocks": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => NoteDocumentBlockSerde.shape}}}
}});

export interface NoteDocumentBlock {
  readonly "id": string;
  readonly "type": string;
  readonly "props": JsonValue;
  readonly "content": JsonValue;
  readonly "children": readonly (NoteDocumentBlock)[];
}

export const NoteDocumentBlockSerde: Serde<NoteDocumentBlock> = defineSerde<NoteDocumentBlock>({kind:'struct',denyUnknown:false,fields:{
  "id": {shape: {kind: 'string'}},
  "type": {shape: {kind: 'string'}},
  "props": {shape: {kind: 'json'}},
  "content": {shape: {kind: 'json'}},
  "children": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => NoteDocumentBlockSerde.shape}}}
}});

export interface NoteDocumentAnalysis {
  readonly "document": NoteDocument;
  readonly "knownBlockTypes": readonly (string)[];
  readonly "result": NoteDocumentAnalysisResult;
}

export const NoteDocumentAnalysisSerde: Serde<NoteDocumentAnalysis> = defineSerde<NoteDocumentAnalysis>({kind:'struct',denyUnknown:true,fields:{
  "document": {shape: {kind: 'ref', resolve: () => NoteDocumentSerde.shape}},
  "knownBlockTypes": {shape: {kind: 'array', item: {kind: 'string'}}},
  "result": {shape: {kind: 'ref', resolve: () => NoteDocumentAnalysisResultSerde.shape}}
}});

export type NoteDocumentAnalysisResult =
  {readonly "kind": "ready"; readonly "text": string; readonly "foldedText": string}
  | {readonly "kind": "invalid"; readonly "cause": string};

export const NoteDocumentAnalysisResultSerde: Serde<NoteDocumentAnalysisResult> = defineSerde<NoteDocumentAnalysisResult>({kind:'enum',tag:"kind",variants:[
{name:"ready",shape:{kind:'struct',denyUnknown:true,fields:{
  "text": {shape: {kind: 'string'}},
  "foldedText": {shape: {kind: 'string'}}
}}},
{name:"invalid",shape:{kind:'struct',denyUnknown:true,fields:{
  "cause": {shape: {kind: 'string'}}
}}}
]});
