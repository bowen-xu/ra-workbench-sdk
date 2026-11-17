/** Migrated from packages/workbench-native-sdk/src/writing_catalog.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";
import {WritingNotePreparation, WritingNotePreparationSerde} from "./writing-file.js";
import {WritingNoteCatalogProjection, WritingNoteCatalogProjectionSerde} from "./writing-file.js";
import {DataRows, DataRowsSerde} from "./data.js";
import {NoteDocumentAnalysis, NoteDocumentAnalysisSerde} from "./note-document.js";

export type PreparationScope =
  "active"
  | "archived"
  | "live";

export const PreparationScopeSerde = defineSerde<PreparationScope>({kind:'enum',variants:[
{name:"active",shape:{kind:'unit'},unit:true},
{name:"archived",shape:{kind:'unit'},unit:true},
{name:"live",shape:{kind:'unit'},unit:true}
]});

export interface Preparation {
  readonly "processedCount": bigint;
  readonly "pendingCount": bigint;
  readonly "errorCount": bigint;
}

export const PreparationSerde = defineSerde<Preparation>({kind:'struct',denyUnknown:false,fields:{
  "processedCount": {shape: {kind: 'usize'}},
  "pendingCount": {shape: {kind: 'i64'}},
  "errorCount": {shape: {kind: 'i64'}}
}});

export interface PendingFile {
  readonly "manuscriptId": string;
  readonly "path": string;
  readonly "hash": string;
}

export const PendingFileSerde = defineSerde<PendingFile>({kind:'struct',denyUnknown:true,fields:{
  "manuscriptId": {shape: {kind: 'string'}},
  "path": {shape: {kind: 'string'}},
  "hash": {shape: {kind: 'string'}}
}});

export type FileRead =
  {readonly "kind": "read"; readonly "content": string; readonly "hash": string}
  | {readonly "kind": "failed"; readonly "cause": string};

export const FileReadSerde = defineSerde<FileRead>({kind:'enum',tag:"kind",variants:[
{name:"read",shape:{kind:'struct',denyUnknown:true,fields:{
  "content": {shape: {kind: 'string'}},
  "hash": {shape: {kind: 'string'}}
}}},
{name:"failed",shape:{kind:'struct',denyUnknown:true,fields:{
  "cause": {shape: {kind: 'string'}}
}}}
]});

export interface ItemInput {
  readonly "file": PendingFile;
  readonly "read": FileRead;
  readonly "noteTitle": string;
}

export const ItemInputSerde = defineSerde<ItemInput>({kind:'struct',denyUnknown:true,fields:{
  "file": {shape: {kind: 'ref', resolve: () => PendingFileSerde.shape}},
  "read": {shape: {kind: 'ref', resolve: () => FileReadSerde.shape}},
  "noteTitle": {shape: {kind: 'string'}}
}});

export interface ItemPreparation {
  readonly "input": ItemInput;
  readonly "note": (WritingNotePreparation | null);
}

export const ItemPreparationSerde = defineSerde<ItemPreparation>({kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => ItemInputSerde.shape}},
  "note": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => WritingNotePreparationSerde.shape}}, required: true}
}});

export type ItemEffect =
  {readonly "kind": "record"; readonly "projection": WritingNoteCatalogProjection}
  | {readonly "kind": "externalChange"; }
  | {readonly "kind": "error"; readonly "cause": string};

export const ItemEffectSerde = defineSerde<ItemEffect>({kind:'enum',tag:"kind",variants:[
{name:"record",shape:{kind:'struct',denyUnknown:true,fields:{
  "projection": {shape: {kind: 'ref', resolve: () => WritingNoteCatalogProjectionSerde.shape}}
}}},
{name:"externalChange",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"error",shape:{kind:'struct',denyUnknown:true,fields:{
  "cause": {shape: {kind: 'string'}}
}}}
]});

export interface ItemPlan {
  readonly "preparation": ItemPreparation;
  readonly "effect": ItemEffect;
  readonly "duplicateIdentityCause": string;
}

export const ItemPlanSerde = defineSerde<ItemPlan>({kind:'struct',denyUnknown:true,fields:{
  "preparation": {shape: {kind: 'ref', resolve: () => ItemPreparationSerde.shape}},
  "effect": {shape: {kind: 'ref', resolve: () => ItemEffectSerde.shape}},
  "duplicateIdentityCause": {shape: {kind: 'string'}}
}});

export type CatalogInput =
  {readonly "phase": "batch"; readonly "scope": PreparationScope; readonly "retryErrors": boolean}
  | {readonly "phase": "pending"; readonly "rows": DataRows}
  | {readonly "phase": "prepareItem"; readonly "item": ItemInput}
  | {readonly "phase": "finishItem"; readonly "preparation": ItemPreparation; readonly "analysis": (NoteDocumentAnalysis | null)}
  | {readonly "phase": "finish"; readonly "processedCount": bigint; readonly "rows": DataRows};

export const CatalogInputSerde = defineSerde<CatalogInput>({kind:'enum',tag:"phase",variants:[
{name:"batch",shape:{kind:'struct',denyUnknown:true,fields:{
  "scope": {shape: {kind: 'ref', resolve: () => PreparationScopeSerde.shape}},
  "retryErrors": {shape: {kind: 'bool'}}
}}},
{name:"pending",shape:{kind:'struct',denyUnknown:true,fields:{
  "rows": {shape: {kind: 'ref', resolve: () => DataRowsSerde.shape}}
}}},
{name:"prepareItem",shape:{kind:'struct',denyUnknown:true,fields:{
  "item": {shape: {kind: 'ref', resolve: () => ItemInputSerde.shape}}
}}},
{name:"finishItem",shape:{kind:'struct',denyUnknown:true,fields:{
  "preparation": {shape: {kind: 'ref', resolve: () => ItemPreparationSerde.shape}},
  "analysis": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => NoteDocumentAnalysisSerde.shape}}, required: true}
}}},
{name:"finish",shape:{kind:'struct',denyUnknown:true,fields:{
  "processedCount": {shape: {kind: 'usize'}},
  "rows": {shape: {kind: 'ref', resolve: () => DataRowsSerde.shape}}
}}}
]});

export type CatalogDecision =
  {readonly "phase": "batch"; readonly "statuses": readonly [string, string]}
  | {readonly "phase": "pending"; readonly "files": readonly (PendingFile)[]}
  | {readonly "phase": "prepareItem"; readonly "preparation": ItemPreparation}
  | {readonly "phase": "finishItem"; readonly "plan": ItemPlan}
  | {readonly "phase": "finish"; readonly "result": Preparation};

export const CatalogDecisionSerde = defineSerde<CatalogDecision>({kind:'enum',tag:"phase",variants:[
{name:"batch",shape:{kind:'struct',denyUnknown:true,fields:{
  "statuses": {shape: {kind: 'tuple', items: [{kind: 'string'}, {kind: 'string'}]}}
}}},
{name:"pending",shape:{kind:'struct',denyUnknown:true,fields:{
  "files": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => PendingFileSerde.shape}}}
}}},
{name:"prepareItem",shape:{kind:'struct',denyUnknown:true,fields:{
  "preparation": {shape: {kind: 'ref', resolve: () => ItemPreparationSerde.shape}}
}}},
{name:"finishItem",shape:{kind:'struct',denyUnknown:true,fields:{
  "plan": {shape: {kind: 'ref', resolve: () => ItemPlanSerde.shape}}
}}},
{name:"finish",shape:{kind:'struct',denyUnknown:true,fields:{
  "result": {shape: {kind: 'ref', resolve: () => PreparationSerde.shape}}
}}}
]});
