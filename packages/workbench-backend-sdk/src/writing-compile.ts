/** Migrated from packages/workbench-native-sdk/src/writing_compile.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";

export interface LatexTool {
  readonly "name": string;
  readonly "available": boolean;
  readonly "path": (string | null);
  readonly "version": (string | null);
}

export const LatexToolSerde: Serde<LatexTool> = defineSerde<LatexTool>({kind:'struct',denyUnknown:false,fields:{
  "name": {shape: {kind: 'string'}},
  "available": {shape: {kind: 'bool'}},
  "path": {shape: {kind: 'option', item: {kind: 'string'}}},
  "version": {shape: {kind: 'option', item: {kind: 'string'}}}
}});

export interface LatexToolchainInfo {
  readonly "available": boolean;
  readonly "tools": readonly (LatexTool)[];
  readonly "supportedEngines": readonly (string)[];
  readonly "checkedAt": string;
}

export const LatexToolchainInfoSerde: Serde<LatexToolchainInfo> = defineSerde<LatexToolchainInfo>({kind:'struct',denyUnknown:false,fields:{
  "available": {shape: {kind: 'bool'}},
  "tools": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => LatexToolSerde.shape}}},
  "supportedEngines": {shape: {kind: 'array', item: {kind: 'string'}}},
  "checkedAt": {shape: {kind: 'string'}}
}});

export interface CompileDiagnostic {
  readonly "severity": string;
  readonly "message": string;
  readonly "file": (string | null);
  readonly "line": (bigint | null);
  readonly "column": (bigint | null);
}

export const CompileDiagnosticSerde: Serde<CompileDiagnostic> = defineSerde<CompileDiagnostic>({kind:'struct',denyUnknown:false,fields:{
  "severity": {shape: {kind: 'string'}},
  "message": {shape: {kind: 'string'}},
  "file": {shape: {kind: 'option', item: {kind: 'string'}}},
  "line": {shape: {kind: 'option', item: {kind: 'i64'}}},
  "column": {shape: {kind: 'option', item: {kind: 'i64'}}}
}});

export interface CompileArtifact {
  readonly "kind": string;
  readonly "byteSize": bigint;
  readonly "contentHash": (string | null);
}

export const CompileArtifactSerde: Serde<CompileArtifact> = defineSerde<CompileArtifact>({kind:'struct',denyUnknown:false,fields:{
  "kind": {shape: {kind: 'string'}},
  "byteSize": {shape: {kind: 'i64'}},
  "contentHash": {shape: {kind: 'option', item: {kind: 'string'}}}
}});

export interface CompileRun {
  readonly "id": string;
  readonly "manuscriptId": string;
  readonly "engine": string;
  readonly "status": string;
  readonly "diagnostics": readonly (CompileDiagnostic)[];
  readonly "artifacts": readonly (CompileArtifact)[];
  readonly "rawOutput": string;
  readonly "exitCode": (number | null);
  readonly "startedAt": (string | null);
  readonly "finishedAt": (string | null);
}

export const CompileRunSerde: Serde<CompileRun> = defineSerde<CompileRun>({kind:'struct',denyUnknown:false,fields:{
  "id": {shape: {kind: 'string'}},
  "manuscriptId": {shape: {kind: 'string'}},
  "engine": {shape: {kind: 'string'}},
  "status": {shape: {kind: 'string'}},
  "diagnostics": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => CompileDiagnosticSerde.shape}}},
  "artifacts": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => CompileArtifactSerde.shape}}},
  "rawOutput": {shape: {kind: 'string'}},
  "exitCode": {shape: {kind: 'option', item: {kind: 'i32'}}},
  "startedAt": {shape: {kind: 'option', item: {kind: 'string'}}},
  "finishedAt": {shape: {kind: 'option', item: {kind: 'string'}}}
}});

export interface SynctexPdfLocation {
  readonly "page": number;
  readonly "x": number;
  readonly "y": number;
  readonly "width": number;
  readonly "height": number;
}

export const SynctexPdfLocationSerde: Serde<SynctexPdfLocation> = defineSerde<SynctexPdfLocation>({kind:'struct',denyUnknown:false,fields:{
  "page": {shape: {kind: 'u32'}},
  "x": {shape: {kind: 'f64'}},
  "y": {shape: {kind: 'f64'}},
  "width": {shape: {kind: 'f64'}},
  "height": {shape: {kind: 'f64'}}
}});

export interface SynctexSourceLocation {
  readonly "relativePath": string;
  readonly "line": number;
  readonly "column": (number | null);
}

export const SynctexSourceLocationSerde: Serde<SynctexSourceLocation> = defineSerde<SynctexSourceLocation>({kind:'struct',denyUnknown:false,fields:{
  "relativePath": {shape: {kind: 'string'}},
  "line": {shape: {kind: 'u32'}},
  "column": {shape: {kind: 'option', item: {kind: 'u32'}}}
}});

export interface CompileOptions {
  readonly "draft": boolean;
  readonly "stopOnFirstError": boolean;
  readonly "fromScratch": boolean;
}

/** Original derived Default and struct-level serde(default): writing_compile.rs:77–83. */
export function compileOptionsDefault(): CompileOptions {
  return {draft: false, stopOnFirstError: false, fromScratch: false};
}

export const CompileOptionsSerde: Serde<CompileOptions> = defineSerde<CompileOptions>({kind:'struct',denyUnknown:false,fields:{
  "draft": {shape: {kind: 'bool'}, default: false},
  "stopOnFirstError": {shape: {kind: 'bool'}, default: false},
  "fromScratch": {shape: {kind: 'bool'}, default: false}
}});

export * from "./writing-compile/decisions.js";
export * as synctex from "./writing-compile/synctex.js";
