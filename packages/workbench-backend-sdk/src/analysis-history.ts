/** Migrated from packages/workbench-native-sdk/src/analysis_history.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";
import {type CapturedWorkflowV1, CapturedWorkflowV1Serde} from "./analysis-history/rows.js";
import {type PaperAnalysisWorkflow, PaperAnalysisWorkflowSerde} from "./analysis-history/contracts.js";

export const CAPABILITY_ID = "literature.analysis-history";

export const CAPABILITY_VERSION = 1;

export type HistoryRequestV1 =
  {readonly "kind": "get"; readonly "workflowId": string}
  | {readonly "kind": "latest"; readonly "paperId": string};

export const HistoryRequestV1Serde: Serde<HistoryRequestV1> = defineSerde<HistoryRequestV1>({kind:'enum',tag:"kind",variants:[
{name:"get",shape:{kind:'struct',denyUnknown:true,fields:{
  "workflowId": {shape: {kind: 'string'}}
}}},
{name:"latest",shape:{kind:'struct',denyUnknown:true,fields:{
  "paperId": {shape: {kind: 'string'}}
}}}
]});

export interface HistoryInputV1 {
  readonly "request": HistoryRequestV1;
  readonly "workflow": (CapturedWorkflowV1 | null);
}

export const HistoryInputV1Serde: Serde<HistoryInputV1> = defineSerde<HistoryInputV1>({kind:'struct',denyUnknown:true,fields:{
  "request": {shape: {kind: 'ref', resolve: () => HistoryRequestV1Serde.shape}},
  "workflow": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => CapturedWorkflowV1Serde.shape}}}
}});

export interface HistoryWireInputV1 {
  readonly "cborBase64": string;
}

export const HistoryWireInputV1Serde: Serde<HistoryWireInputV1> = defineSerde<HistoryWireInputV1>({kind:'struct',denyUnknown:true,fields:{
  "cborBase64": {shape: {kind: 'string'}}
}});

export interface HistoryWireOutcomeV1 {
  readonly "input": HistoryWireInputV1;
  readonly "resultCborBase64": string;
}

export const HistoryWireOutcomeV1Serde: Serde<HistoryWireOutcomeV1> = defineSerde<HistoryWireOutcomeV1>({kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => HistoryWireInputV1Serde.shape}},
  "resultCborBase64": {shape: {kind: 'string'}}
}});

export type HistoryRejectionV1 =
  "notFound";

export const HistoryRejectionV1Serde: Serde<HistoryRejectionV1> = defineSerde<HistoryRejectionV1>({kind:'enum',variants:[
{name:"notFound",shape:{kind:'unit'},unit:true}
]});

export type HistoryResultV1 = SerdeResult<(PaperAnalysisWorkflow | null), HistoryRejectionV1>;

export const HistoryResultV1Serde: Serde<HistoryResultV1> = defineSerde<HistoryResultV1>({kind:'enum',variants:[{name:'Ok',shape:{kind: 'option', item: {kind: 'ref', resolve: () => PaperAnalysisWorkflowSerde.shape}}},{name:'Err',shape:{kind: 'ref', resolve: () => HistoryRejectionV1Serde.shape}}]});


export function historyInputMatchesResult(input: HistoryInputV1, result: HistoryResultV1): boolean {
  const captured=input.workflow;
  if(captured===null){return 'Err' in result?result.Err==='notFound'&&input.request.kind==='get':result.Ok===null&&input.request.kind==='latest';}
  if(!('Ok' in result)||result.Ok===null)return false;
  const workflow=result.Ok;
  return workflow.id===captured.row.id&&workflow.paperId===captured.row.paperId&&workflow.contextSnapshotId===captured.row.contextSnapshotId
    &&workflow.revision===captured.row.revision&&workflow.activeClientRequestId===null&&workflow.turns.length===captured.turns.length
    &&workflow.turns.every((turn,index)=>{const capturedTurn=captured.turns[index];return capturedTurn!==undefined&&turn.id===capturedTurn.row.id&&turn.workflowId===capturedTurn.row.workflowId
      &&turn.attempts.length===capturedTurn.attempts.length&&turn.attempts.every((attempt,ordinal)=>{const row=capturedTurn.attempts[ordinal];return row!==undefined&&attempt.id===row.id&&attempt.turnId===row.turnId;});});
}

export * as contracts from "./analysis-history/contracts.js";
export * as rows from "./analysis-history/rows.js";


/** Original thiserror Display messages, without platform ownership. */
export function historyRejectionV1Message(value:HistoryRejectionV1):string{
 if(value==="notFound")return "找不到论文分析工作流";
 throw new Error('invalid HistoryRejectionV1');
}
