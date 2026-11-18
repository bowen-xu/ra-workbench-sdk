/** Migrated from packages/workbench-native-sdk/src/writing_compile/decisions.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "../json-wire.js";
import type {SerdeResult, Serde, Shape} from "../serde.js";
import {defineSerde} from "../serde.js";
import {type SynctexSourceLocation, SynctexSourceLocationSerde} from "../writing-compile.js";
import {type CompileRun, CompileRunSerde} from "../writing-compile.js";
import {type LatexToolchainInfo, LatexToolchainInfoSerde} from "../writing-compile.js";
import {type LatexTool, LatexToolSerde} from "../writing-compile.js";
import {type CompileOptions, CompileOptionsSerde} from "../writing-compile.js";
import {type PdfLocationBits, PdfLocationBitsSerde} from "./synctex.js";
import {type InverseCandidates, InverseCandidatesSerde} from "./synctex.js";
import {type CompileDiagnostic, CompileDiagnosticSerde} from "../writing-compile.js";

export type Rejection =
  "invalidPath"
  | "synctexNoResult"
  | "invalidEngine"
  | "toolchainUnavailable";

export const RejectionSerde: Serde<Rejection> = defineSerde<Rejection>({kind:'enum',variants:[
{name:"invalidPath",shape:{kind:'unit'},unit:true},
{name:"synctexNoResult",shape:{kind:'unit'},unit:true},
{name:"invalidEngine",shape:{kind:'unit'},unit:true},
{name:"toolchainUnavailable",shape:{kind:'unit'},unit:true}
]});

export type Input =
  {readonly "phase": "validateForward"; readonly "runId": (string | null); readonly "relativePath": string; readonly "line": number}
  | {readonly "phase": "validateInverse"; readonly "runId": (string | null); readonly "page": number; readonly "xBits": bigint; readonly "yBits": bigint}
  | {readonly "phase": "forwardOutput"; readonly "rawOutput": string}
  | {readonly "phase": "inverseCandidates"; readonly "rawOutput": string}
  | {readonly "phase": "inverseResolved"; readonly "locations": readonly (SynctexSourceLocation)[]; readonly "invalidInput": boolean; readonly "generatedInput": boolean}
  | {readonly "phase": "completion"; readonly "state": ProcessState; readonly "successful": boolean; readonly "rawOutput": string}
  | {readonly "phase": "projectRun"; readonly "run": CompileRun}
  | {readonly "phase": "validateEngine"; readonly "engine": string}
  | {readonly "phase": "engineArgument"; readonly "engine": string}
  | {readonly "phase": "validateToolchain"; readonly "engine": string; readonly "toolchain": LatexToolchainInfo}
  | {readonly "phase": "projectToolchain"; readonly "tools": readonly (LatexTool)[]; readonly "checkedAt": string}
  | {readonly "phase": "flags"; readonly "options": CompileOptions}
  | {readonly "phase": "diagnostics"; readonly "rawOutput": string};

export const InputSerde: Serde<Input> = defineSerde<Input>({kind:'enum',tag:"phase",variants:[
{name:"validateForward",shape:{kind:'struct',denyUnknown:true,fields:{
  "runId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "relativePath": {shape: {kind: 'string'}},
  "line": {shape: {kind: 'u32'}}
}}},
{name:"validateInverse",shape:{kind:'struct',denyUnknown:true,fields:{
  "runId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "page": {shape: {kind: 'u32'}},
  "xBits": {shape: {kind: 'u64'}},
  "yBits": {shape: {kind: 'u64'}}
}}},
{name:"forwardOutput",shape:{kind:'struct',denyUnknown:true,fields:{
  "rawOutput": {shape: {kind: 'string'}}
}}},
{name:"inverseCandidates",shape:{kind:'struct',denyUnknown:true,fields:{
  "rawOutput": {shape: {kind: 'string'}}
}}},
{name:"inverseResolved",shape:{kind:'struct',denyUnknown:true,fields:{
  "locations": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => SynctexSourceLocationSerde.shape}}},
  "invalidInput": {shape: {kind: 'bool'}},
  "generatedInput": {shape: {kind: 'bool'}}
}}},
{name:"completion",shape:{kind:'struct',denyUnknown:true,fields:{
  "state": {shape: {kind: 'ref', resolve: () => ProcessStateSerde.shape}},
  "successful": {shape: {kind: 'bool'}},
  "rawOutput": {shape: {kind: 'string'}}
}}},
{name:"projectRun",shape:{kind:'struct',denyUnknown:true,fields:{
  "run": {shape: {kind: 'ref', resolve: () => CompileRunSerde.shape}}
}}},
{name:"validateEngine",shape:{kind:'struct',denyUnknown:true,fields:{
  "engine": {shape: {kind: 'string'}}
}}},
{name:"engineArgument",shape:{kind:'struct',denyUnknown:true,fields:{
  "engine": {shape: {kind: 'string'}}
}}},
{name:"validateToolchain",shape:{kind:'struct',denyUnknown:true,fields:{
  "engine": {shape: {kind: 'string'}},
  "toolchain": {shape: {kind: 'ref', resolve: () => LatexToolchainInfoSerde.shape}}
}}},
{name:"projectToolchain",shape:{kind:'struct',denyUnknown:true,fields:{
  "tools": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => LatexToolSerde.shape}}},
  "checkedAt": {shape: {kind: 'string'}}
}}},
{name:"flags",shape:{kind:'struct',denyUnknown:true,fields:{
  "options": {shape: {kind: 'ref', resolve: () => CompileOptionsSerde.shape}}
}}},
{name:"diagnostics",shape:{kind:'struct',denyUnknown:true,fields:{
  "rawOutput": {shape: {kind: 'string'}}
}}}
]});

export type EngineArgument =
  "pdf"
  | "xelatex"
  | "lualatex";

export const EngineArgumentSerde: Serde<EngineArgument> = defineSerde<EngineArgument>({kind:'enum',variants:[
{name:"pdf",shape:{kind:'unit'},unit:true},
{name:"xelatex",shape:{kind:'unit'},unit:true},
{name:"lualatex",shape:{kind:'unit'},unit:true}
]});

export type Flag =
  "haltOnError"
  | "force"
  | "draftGraphics"
  | "fromScratch";

export const FlagSerde: Serde<Flag> = defineSerde<Flag>({kind:'enum',variants:[
{name:"haltOnError",shape:{kind:'unit'},unit:true},
{name:"force",shape:{kind:'unit'},unit:true},
{name:"draftGraphics",shape:{kind:'unit'},unit:true},
{name:"fromScratch",shape:{kind:'unit'},unit:true}
]});

export type Decision =
  {readonly "kind": "forwardLocations"; readonly "locations": readonly (PdfLocationBits)[]}
  | {readonly "kind": "inverseCandidates"; readonly "candidates": InverseCandidates}
  | {readonly "kind": "inverseLocations"; readonly "locations": readonly (SynctexSourceLocation)[]}
  | {readonly "kind": "completion"; readonly "status": RunStatus; readonly "diagnostics": readonly (CompileDiagnostic)[]}
  | {readonly "kind": "run"; readonly "run": CompileRun}
  | {readonly "kind": "accepted"}
  | {readonly "kind": "engineArgument"; readonly "argument": EngineArgument}
  | {readonly "kind": "toolchain"; readonly "toolchain": LatexToolchainInfo}
  | {readonly "kind": "flags"; readonly "flags": readonly (Flag)[]}
  | {readonly "kind": "diagnostics"; readonly "items": readonly (CompileDiagnostic)[]}
  | {readonly "kind": "rejected"; readonly "reason": Rejection};

export const DecisionSerde: Serde<Decision> = defineSerde<Decision>({kind:'enum',tag:"kind",variants:[
{name:"forwardLocations",shape:{kind:'struct',denyUnknown:true,fields:{
  "locations": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => PdfLocationBitsSerde.shape}}}
}}},
{name:"inverseCandidates",shape:{kind:'struct',denyUnknown:true,fields:{
  "candidates": {shape: {kind: 'ref', resolve: () => InverseCandidatesSerde.shape}}
}}},
{name:"inverseLocations",shape:{kind:'struct',denyUnknown:true,fields:{
  "locations": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => SynctexSourceLocationSerde.shape}}}
}}},
{name:"completion",shape:{kind:'struct',denyUnknown:true,fields:{
  "status": {shape: {kind: 'ref', resolve: () => RunStatusSerde.shape}},
  "diagnostics": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => CompileDiagnosticSerde.shape}}}
}}},
{name:"run",shape:{kind:'struct',denyUnknown:true,fields:{
  "run": {shape: {kind: 'ref', resolve: () => CompileRunSerde.shape}}
}}},
{name:"accepted",shape:{kind:'unit'},unit:true},
{name:"engineArgument",shape:{kind:'struct',denyUnknown:true,fields:{
  "argument": {shape: {kind: 'ref', resolve: () => EngineArgumentSerde.shape}}
}}},
{name:"toolchain",shape:{kind:'struct',denyUnknown:true,fields:{
  "toolchain": {shape: {kind: 'ref', resolve: () => LatexToolchainInfoSerde.shape}}
}}},
{name:"flags",shape:{kind:'struct',denyUnknown:true,fields:{
  "flags": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => FlagSerde.shape}}}
}}},
{name:"diagnostics",shape:{kind:'struct',denyUnknown:true,fields:{
  "items": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => CompileDiagnosticSerde.shape}}}
}}},
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "reason": {shape: {kind: 'ref', resolve: () => RejectionSerde.shape}}
}}}
]});

export type ProcessState =
  "completed"
  | "cancelled"
  | "timedOut";

export const ProcessStateSerde: Serde<ProcessState> = defineSerde<ProcessState>({kind:'enum',variants:[
{name:"completed",shape:{kind:'unit'},unit:true},
{name:"cancelled",shape:{kind:'unit'},unit:true},
{name:"timedOut",shape:{kind:'unit'},unit:true}
]});

export type RunStatus =
  "succeeded"
  | "failed"
  | "cancelled"
  | "timedOut";

export const RunStatusSerde: Serde<RunStatus> = defineSerde<RunStatus>({kind:'enum',variants:[
{name:"succeeded",shape:{kind:'unit'},unit:true},
{name:"failed",shape:{kind:'unit'},unit:true},
{name:"cancelled",shape:{kind:'unit'},unit:true},
{name:"timedOut",shape:{kind:'unit'},unit:true}
]});

export interface Completion {
  readonly "status": RunStatus;
  readonly "diagnostics": readonly (CompileDiagnostic)[];
}

export const CompletionSerde: Serde<Completion> = defineSerde<Completion>({kind:'struct',denyUnknown:true,fields:{
  "status": {shape: {kind: 'ref', resolve: () => RunStatusSerde.shape}},
  "diagnostics": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => CompileDiagnosticSerde.shape}}}
}});


export function engineArgument(value: EngineArgument): string {
  return ({pdf:'-pdf',xelatex:'-xelatex',lualatex:'-lualatex'} as const)[value];
}
export function flagArgument(value: Flag): string {
  return ({haltOnError:'-halt-on-error',force:'-f',
    draftGraphics:'-usepretex=\\PassOptionsToPackage{draft}{graphics}\\PassOptionsToPackage{draft}{graphicx}',fromScratch:'-gg'} as const)[value];
}
export function runStatusStoredValue(value: RunStatus): string { return value === 'timedOut' ? 'timed_out' : value; }

/** Original EngineArgument::argument literal mapping. */
export function engineArgumentArgument(value: EngineArgument): string {
  if (value === "pdf") return "-pdf";
  if (value === "xelatex") return "-xelatex";
  if (value === "lualatex") return "-lualatex";
  throw new Error('invalid EngineArgument');
}


/** Original thiserror Display messages, without platform ownership. */
export function rejectionMessage(value:Rejection):string{
 if(value==="invalidPath")return "稿件路径无效";
 if(value==="synctexNoResult")return "SyncTeX 没有找到对应位置";
 if(value==="invalidEngine")return "LaTeX engine 只允许 pdflatex、xelatex 或 lualatex";
 if(value==="toolchainUnavailable")return "本机没有可用的 latexmk 与 LaTeX engine";
 throw new Error('invalid Rejection');
}
