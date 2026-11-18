/** Migrated from packages/workbench-native-sdk/src/reading_history.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";
import {type ReadingSessionRowV1, ReadingSessionRowV1Serde} from "./paper-context-prepare.js";
import {type PaperAiReadingTurn, PaperAiReadingTurnSerde} from "./reading-history/contracts.js";
import {type PaperAiReadingAttachmentStatus, PaperAiReadingAttachmentStatusSerde} from "./paper-context.js";
import {type PaperAnalysisWorkflow, PaperAnalysisWorkflowSerde} from "./analysis-history/contracts.js";
import {type PaperAiReadingSessionSummary, PaperAiReadingSessionSummarySerde} from "./paper-context-prepare.js";
import {type PaperAiReadingSessionDetail, PaperAiReadingSessionDetailSerde} from "./reading-history/contracts.js";
import {type PaperAiReadingTurnDebugData, PaperAiReadingTurnDebugDataSerde} from "./reading-history/contracts.js";
import {type PaperReadingBootstrapOptions, PaperReadingBootstrapOptionsSerde} from "./reading-history/contracts.js";

export const CAPABILITY_ID = "literature.reading-history";

export const CAPABILITY_VERSION = 1;

export type ReadingHistoryRequestV1 =
  {readonly "kind": "list"; readonly "paperId": string}
  | {readonly "kind": "session"; readonly "sessionId": string}
  | {readonly "kind": "debug"; readonly "turnId": string}
  | {readonly "kind": "archive"; readonly "sessionId": string}
  | {readonly "kind": "bootstrap"; readonly "paperId": string; readonly "attachmentIds": readonly (string)[]};

export const ReadingHistoryRequestV1Serde: Serde<ReadingHistoryRequestV1> = defineSerde<ReadingHistoryRequestV1>({kind:'enum',tag:"kind",variants:[
{name:"list",shape:{kind:'struct',denyUnknown:true,fields:{
  "paperId": {shape: {kind: 'string'}}
}}},
{name:"session",shape:{kind:'struct',denyUnknown:true,fields:{
  "sessionId": {shape: {kind: 'string'}}
}}},
{name:"debug",shape:{kind:'struct',denyUnknown:true,fields:{
  "turnId": {shape: {kind: 'string'}}
}}},
{name:"archive",shape:{kind:'struct',denyUnknown:true,fields:{
  "sessionId": {shape: {kind: 'string'}}
}}},
{name:"bootstrap",shape:{kind:'struct',denyUnknown:true,fields:{
  "paperId": {shape: {kind: 'string'}},
  "attachmentIds": {shape: {kind: 'array', item: {kind: 'string'}}}
}}}
]});

export interface ReadingDebugRowV1 {
  readonly "turnId": string;
  readonly "rawRequestJson": (string | null);
  readonly "rawResponseJson": (string | null);
}

export const ReadingDebugRowV1Serde: Serde<ReadingDebugRowV1> = defineSerde<ReadingDebugRowV1>({kind:'struct',denyUnknown:true,fields:{
  "turnId": {shape: {kind: 'string'}},
  "rawRequestJson": {shape: {kind: 'option', item: {kind: 'string'}}},
  "rawResponseJson": {shape: {kind: 'option', item: {kind: 'string'}}}
}});

export type ReadingHistoryInputV1 =
  {readonly "kind": "list"; readonly "rows": readonly (ReadingSessionRowV1)[]}
  | {readonly "kind": "session"; readonly "summary": (ReadingSessionRowV1 | null); readonly "turns": readonly (PaperAiReadingTurn)[]}
  | {readonly "kind": "debugIdentity"; readonly "turnId": string}
  | {readonly "kind": "debugRecord"; readonly "row": (ReadingDebugRowV1 | null)}
  | {readonly "kind": "archive"; readonly "sessionId": string}
  | {readonly "kind": "bootstrapSources"; readonly "statuses": readonly (PaperAiReadingAttachmentStatus)[]}
  | {readonly "kind": "bootstrapHistory"; readonly "workflow": (PaperAnalysisWorkflow | null)}
  | {readonly "kind": "bootstrapSnapshot"; readonly "statuses": readonly (PaperAiReadingAttachmentStatus)[]; readonly "workflow": PaperAnalysisWorkflow; readonly "attachments": readonly (readonly [string, string, string])[]};

export const ReadingHistoryInputV1Serde: Serde<ReadingHistoryInputV1> = defineSerde<ReadingHistoryInputV1>({kind:'enum',tag:"kind",variants:[
{name:"list",shape:{kind:'struct',denyUnknown:true,fields:{
  "rows": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => ReadingSessionRowV1Serde.shape}}}
}}},
{name:"session",shape:{kind:'struct',denyUnknown:true,fields:{
  "summary": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => ReadingSessionRowV1Serde.shape}}},
  "turns": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => PaperAiReadingTurnSerde.shape}}}
}}},
{name:"debugIdentity",shape:{kind:'struct',denyUnknown:true,fields:{
  "turnId": {shape: {kind: 'string'}}
}}},
{name:"debugRecord",shape:{kind:'struct',denyUnknown:true,fields:{
  "row": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => ReadingDebugRowV1Serde.shape}}}
}}},
{name:"archive",shape:{kind:'struct',denyUnknown:true,fields:{
  "sessionId": {shape: {kind: 'string'}}
}}},
{name:"bootstrapSources",shape:{kind:'struct',denyUnknown:true,fields:{
  "statuses": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => PaperAiReadingAttachmentStatusSerde.shape}}}
}}},
{name:"bootstrapHistory",shape:{kind:'struct',denyUnknown:true,fields:{
  "workflow": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => PaperAnalysisWorkflowSerde.shape}}}
}}},
{name:"bootstrapSnapshot",shape:{kind:'struct',denyUnknown:true,fields:{
  "statuses": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => PaperAiReadingAttachmentStatusSerde.shape}}},
  "workflow": {shape: {kind: 'ref', resolve: () => PaperAnalysisWorkflowSerde.shape}},
  "attachments": {shape: {kind: 'array', item: {kind: 'tuple', items: [{kind: 'string'}, {kind: 'string'}, {kind: 'string'}]}}}
}}}
]});

export type ReadingHistoryDecisionV1 =
  {readonly "kind": "list"; readonly "sessions": readonly (PaperAiReadingSessionSummary)[]}
  | {readonly "kind": "session"; readonly "session": PaperAiReadingSessionDetail}
  | {readonly "kind": "debugIdentity"; readonly "turnId": string}
  | {readonly "kind": "debugRecord"; readonly "data": PaperAiReadingTurnDebugData}
  | {readonly "kind": "archive"; readonly "sessionId": string}
  | {readonly "kind": "historyRequired"; }
  | {readonly "kind": "snapshotRequired"; readonly "contextSnapshotId": string}
  | {readonly "kind": "bootstrap"; readonly "options": PaperReadingBootstrapOptions}
  | {readonly "kind": "rejected"; readonly "message": string};

export const ReadingHistoryDecisionV1Serde: Serde<ReadingHistoryDecisionV1> = defineSerde<ReadingHistoryDecisionV1>({kind:'enum',tag:"kind",variants:[
{name:"list",shape:{kind:'struct',denyUnknown:true,fields:{
  "sessions": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => PaperAiReadingSessionSummarySerde.shape}}}
}}},
{name:"session",shape:{kind:'struct',denyUnknown:true,fields:{
  "session": {shape: {kind: 'ref', resolve: () => PaperAiReadingSessionDetailSerde.shape}}
}}},
{name:"debugIdentity",shape:{kind:'struct',denyUnknown:true,fields:{
  "turnId": {shape: {kind: 'string'}}
}}},
{name:"debugRecord",shape:{kind:'struct',denyUnknown:true,fields:{
  "data": {shape: {kind: 'ref', resolve: () => PaperAiReadingTurnDebugDataSerde.shape}}
}}},
{name:"archive",shape:{kind:'struct',denyUnknown:true,fields:{
  "sessionId": {shape: {kind: 'string'}}
}}},
{name:"historyRequired",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"snapshotRequired",shape:{kind:'struct',denyUnknown:true,fields:{
  "contextSnapshotId": {shape: {kind: 'string'}}
}}},
{name:"bootstrap",shape:{kind:'struct',denyUnknown:true,fields:{
  "options": {shape: {kind: 'ref', resolve: () => PaperReadingBootstrapOptionsSerde.shape}}
}}},
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "message": {shape: {kind: 'string'}}
}}}
]});

export * as contracts from "./reading-history/contracts.js";
