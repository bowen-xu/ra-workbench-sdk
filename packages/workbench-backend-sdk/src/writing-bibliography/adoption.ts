import type {JsonOption} from '../binary-serde.js';
/** Migrated from packages/workbench-native-sdk/src/writing_bibliography/adoption.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "../json-wire.js";
import type {SerdeResult, Serde, Shape} from "../serde.js";
import {defineSerde} from "../serde.js";
import {type ManuscriptFile, ManuscriptFileSerde} from "../writing-project.js";
import {type BibliographyError, BibliographyErrorSerde} from "../writing-bibliography.js";

export interface ImportedEntry {
  readonly "key": string;
  readonly "originalKey": string;
  readonly "original": string;
  readonly "normalized": string;
  readonly "metadata": JsonValue;
}

export const ImportedEntrySerde: Serde<ImportedEntry> = defineSerde<ImportedEntry>({kind:'struct',denyUnknown:true,fields:{
  "key": {shape: {kind: 'string'}},
  "originalKey": {shape: {kind: 'string'}},
  "original": {shape: {kind: 'string'}},
  "normalized": {shape: {kind: 'string'}},
  "metadata": {shape: {kind: 'json'}}
}});

export interface ImportedFile {
  readonly "path": string;
  readonly "original": string;
  readonly "support": string;
  readonly "entries": readonly (ImportedEntry)[];
}

export const ImportedFileSerde: Serde<ImportedFile> = defineSerde<ImportedFile>({kind:'struct',denyUnknown:true,fields:{
  "path": {shape: {kind: 'string'}},
  "original": {shape: {kind: 'string'}},
  "support": {shape: {kind: 'string'}},
  "entries": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => ImportedEntrySerde.shape}}}
}});

export type GeneratedHash =
  {readonly "kind": "unqueried"}
  | {readonly "kind": "ready"; readonly "value": (string | null)};

export const GeneratedHashSerde: Serde<GeneratedHash> = defineSerde<GeneratedHash>({kind:'enum',tag:"kind",variants:[
{name:"unqueried",shape:{kind:'unit'},unit:true},
{name:"ready",shape:{kind:'struct',denyUnknown:true,fields:{
  "value": {shape: {kind: 'option', item: {kind: 'string'}}, required: true}
}}}
]});

export type FileSelection =
  "skip"
  | "needGeneratedHash"
  | "read";

export const FileSelectionSerde: Serde<FileSelection> = defineSerde<FileSelection>({kind:'enum',variants:[
{name:"skip",shape:{kind:'unit'},unit:true},
{name:"needGeneratedHash",shape:{kind:'unit'},unit:true},
{name:"read",shape:{kind:'unit'},unit:true}
]});

export type PublicationChoice =
  "needProof"
  | "publish"
  | "verify";

export const PublicationChoiceSerde: Serde<PublicationChoice> = defineSerde<PublicationChoice>({kind:'enum',variants:[
{name:"needProof",shape:{kind:'unit'},unit:true},
{name:"publish",shape:{kind:'unit'},unit:true},
{name:"verify",shape:{kind:'unit'},unit:true}
]});

export type AdoptionInput =
  {readonly "kind": "resourcePath"; readonly "relativePath": string}
  | {readonly "kind": "normalizeResources"; readonly "sources": readonly (readonly [string, string])[]; readonly "occupied": readonly (string)[]}
  | {readonly "kind": "resourceSource"; readonly "source": string; readonly "mapping": Readonly<Record<string, string>>; readonly "existing": boolean}
  | {readonly "kind": "normalizeBinding"; readonly "entry": string; readonly "key": string}
  | {readonly "kind": "fromLibrary"; readonly "template": (string | null); readonly "key": string; readonly "item": JsonValue}
  | {readonly "kind": "publication"; readonly "always": boolean; readonly "proofCurrent": (boolean | null)}
  | {readonly "kind": "selectFile"; readonly "file": ManuscriptFile; readonly "known": boolean; readonly "generated": GeneratedHash}
  | {readonly "kind": "parse"; readonly "physicalFiles": readonly (readonly [string, string])[]; readonly "originals": (readonly (readonly [string, string])[] | null); readonly "occupied": readonly (string)[]}
  | {readonly "kind": "validateEntry"; readonly "entry": ImportedEntry; readonly "path": string; readonly "originals": (readonly (readonly [string, string])[] | null); readonly "files": readonly (ManuscriptFile)[]}
  | {readonly "kind": "matchLibrary"; readonly "normalizedDoi": string; readonly "draft": JsonValue; readonly "exactDoi": boolean; readonly "candidates": readonly (JsonValue)[]}
  | {readonly "kind": "canonicalEntry"; readonly "entry": ImportedEntry; readonly "library": JsonOption};

export const AdoptionInputSerde: Serde<AdoptionInput> = defineSerde<AdoptionInput>({kind:'enum',tag:"kind",variants:[
{name:"resourcePath",shape:{kind:'struct',denyUnknown:true,fields:{
  "relativePath": {shape: {kind: 'string'}}
}}},
{name:"normalizeResources",shape:{kind:'struct',denyUnknown:true,fields:{
  "sources": {shape: {kind: 'array', item: {kind: 'tuple', items: [{kind: 'string'}, {kind: 'string'}]}}},
  "occupied": {shape: {kind: 'array', item: {kind: 'string'}}}
}}},
{name:"resourceSource",shape:{kind:'struct',denyUnknown:true,fields:{
  "source": {shape: {kind: 'string'}},
  "mapping": {shape: {kind: 'map', item: {kind: 'string'}}},
  "existing": {shape: {kind: 'bool'}}
}}},
{name:"normalizeBinding",shape:{kind:'struct',denyUnknown:true,fields:{
  "entry": {shape: {kind: 'string'}},
  "key": {shape: {kind: 'string'}}
}}},
{name:"fromLibrary",shape:{kind:'struct',denyUnknown:true,fields:{
  "template": {shape: {kind: 'option', item: {kind: 'string'}}, required: true},
  "key": {shape: {kind: 'string'}},
  "item": {shape: {kind: 'json'}}
}}},
{name:"publication",shape:{kind:'struct',denyUnknown:true,fields:{
  "always": {shape: {kind: 'bool'}},
  "proofCurrent": {shape: {kind: 'option', item: {kind: 'bool'}}, required: true}
}}},
{name:"selectFile",shape:{kind:'struct',denyUnknown:true,fields:{
  "file": {shape: {kind: 'ref', resolve: () => ManuscriptFileSerde.shape}},
  "known": {shape: {kind: 'bool'}},
  "generated": {shape: {kind: 'ref', resolve: () => GeneratedHashSerde.shape}}
}}},
{name:"parse",shape:{kind:'struct',denyUnknown:true,fields:{
  "physicalFiles": {shape: {kind: 'array', item: {kind: 'tuple', items: [{kind: 'string'}, {kind: 'string'}]}}},
  "originals": {shape: {kind: 'option', item: {kind: 'array', item: {kind: 'tuple', items: [{kind: 'string'}, {kind: 'string'}]}}}, required: true},
  "occupied": {shape: {kind: 'array', item: {kind: 'string'}}}
}}},
{name:"validateEntry",shape:{kind:'struct',denyUnknown:true,fields:{
  "entry": {shape: {kind: 'ref', resolve: () => ImportedEntrySerde.shape}},
  "path": {shape: {kind: 'string'}},
  "originals": {shape: {kind: 'option', item: {kind: 'array', item: {kind: 'tuple', items: [{kind: 'string'}, {kind: 'string'}]}}}, required: true},
  "files": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => ManuscriptFileSerde.shape}}}
}}},
{name:"matchLibrary",shape:{kind:'struct',denyUnknown:true,fields:{
  "normalizedDoi": {shape: {kind: 'string'}},
  "draft": {shape: {kind: 'json'}},
  "exactDoi": {shape: {kind: 'bool'}},
  "candidates": {shape: {kind: 'array', item: {kind: 'json'}}}
}}},
{name:"canonicalEntry",shape:{kind:'struct',denyUnknown:true,fields:{
  "entry": {shape: {kind: 'ref', resolve: () => ImportedEntrySerde.shape}},
  "library": {shape: {kind:'jsonOption',binaryTagged:false}, required: true}
}}}
]});

export type AdoptionDecision =
  {readonly "kind": "resourcePath"; readonly "fileKind": string; readonly "managedBibliography": boolean}
  | {readonly "kind": "resourcesNormalized"; readonly "plan": ResourceNormalization}
  | {readonly "kind": "resourceSource"; readonly "text": string}
  | {readonly "kind": "publicationChosen"; readonly "result": PublicationChoice}
  | {readonly "kind": "selected"; readonly "result": FileSelection}
  | {readonly "kind": "parsed"; readonly "files": readonly (ImportedFile)[]}
  | {readonly "kind": "entryAccepted"}
  | {readonly "kind": "libraryMatched"; readonly "item": JsonOption}
  | {readonly "kind": "canonicalEntry"; readonly "text": string}
  | {readonly "kind": "rejected"; readonly "reason": BibliographyError};

export const AdoptionDecisionSerde: Serde<AdoptionDecision> = defineSerde<AdoptionDecision>({kind:'enum',tag:"kind",variants:[
{name:"resourcePath",shape:{kind:'struct',denyUnknown:true,fields:{
  "fileKind": {shape: {kind: 'string'}},
  "managedBibliography": {shape: {kind: 'bool'}}
}}},
{name:"resourcesNormalized",shape:{kind:'struct',denyUnknown:true,fields:{
  "plan": {shape: {kind: 'ref', resolve: () => ResourceNormalizationSerde.shape}}
}}},
{name:"resourceSource",shape:{kind:'struct',denyUnknown:true,fields:{
  "text": {shape: {kind: 'string'}}
}}},
{name:"publicationChosen",shape:{kind:'struct',denyUnknown:true,fields:{
  "result": {shape: {kind: 'ref', resolve: () => PublicationChoiceSerde.shape}}
}}},
{name:"selected",shape:{kind:'struct',denyUnknown:true,fields:{
  "result": {shape: {kind: 'ref', resolve: () => FileSelectionSerde.shape}}
}}},
{name:"parsed",shape:{kind:'struct',denyUnknown:true,fields:{
  "files": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => ImportedFileSerde.shape}}}
}}},
{name:"entryAccepted",shape:{kind:'unit'},unit:true},
{name:"libraryMatched",shape:{kind:'struct',denyUnknown:true,fields:{
  "item": {shape: {kind:'jsonOption',binaryTagged:false}, required: true}
}}},
{name:"canonicalEntry",shape:{kind:'struct',denyUnknown:true,fields:{
  "text": {shape: {kind: 'string'}}
}}},
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "reason": {shape: {kind: 'ref', resolve: () => BibliographyErrorSerde.shape}}
}}}
]});

export interface ResourceNormalization {
  readonly "files": readonly (readonly [string, string])[];
  readonly "mapping": Readonly<Record<string, string>>;
  readonly "documentMapping": Readonly<Record<string, string>>;
}

export const ResourceNormalizationSerde: Serde<ResourceNormalization> = defineSerde<ResourceNormalization>({kind:'struct',denyUnknown:true,fields:{
  "files": {shape: {kind: 'array', item: {kind: 'tuple', items: [{kind: 'string'}, {kind: 'string'}]}}},
  "mapping": {shape: {kind: 'map', item: {kind: 'string'}}},
  "documentMapping": {shape: {kind: 'map', item: {kind: 'string'}}}
}});
