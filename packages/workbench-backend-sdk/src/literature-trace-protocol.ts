import * as wire from './wire.js';
import {snapshotMatches} from './native-snapshot.js';
import {ORIGINAL_MARK_SENT} from './retrieval-trace.js';
import {rustEqual} from './rust-values.js';
/** Migrated from packages/workbench-native-sdk/src/literature_trace_protocol.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";
import {type SnapshotRef, SnapshotRefSerde} from "./native-snapshot.js";
import {type CatalogOperation, CatalogOperationSerde} from "./catalog.js";
import {type RetrievalTraceRow, RetrievalTraceRowSerde} from "./retrieval-trace.js";
import {type MarkSentCondition, MarkSentConditionSerde} from "./retrieval-trace.js";
import {type TraceRejection, TraceRejectionSerde} from "./retrieval-trace.js";

export const PROTOCOL_VERSION = 2;

/** The v2 trace envelope keeps its deployed identity for compatibility. */
export const PLUGIN_ID = "literature_library";

export const CAPABILITY_ID = "literature.note-trace-decision";

export const CAPABILITY_VERSION = 1;

export const MAX_FRAME_BYTES = 64 * 1024 * 1024;

export interface Request {
  readonly "protocolVersion": number;
  readonly "pluginId": string;
  readonly "packageKey": string;
  readonly "instanceId": string;
  readonly "requestId": string;
  readonly "body": RequestBody;
}

export const RequestSerde: Serde<Request> = defineSerde<Request>({kind:'struct',denyUnknown:true,fields:{
  "protocolVersion": {shape: {kind: 'u32'}},
  "pluginId": {shape: {kind: 'string'}},
  "packageKey": {shape: {kind: 'string'}},
  "instanceId": {shape: {kind: 'string'}},
  "requestId": {shape: {kind: 'string'}},
  "body": {shape: {kind: 'ref', resolve: () => RequestBodySerde.shape}}
}});

export type RequestBody =
  {readonly "kind": "initialize"}
  | {readonly "kind": "decideNoteTrace"; readonly "snapshot": SnapshotRef}
  | {readonly "kind": "catalog"; readonly "operation": CatalogOperation; readonly "snapshot": SnapshotRef}
  | {readonly "kind": "shutdown"};

export const RequestBodySerde: Serde<RequestBody> = defineSerde<RequestBody>({kind:'enum',tag:"kind",variants:[
{name:"initialize",shape:{kind:'struct',denyUnknown:true,fields:{}}},
{name:"decideNoteTrace",shape:{kind:'struct',denyUnknown:true,fields:{
  "snapshot": {shape: {kind: 'ref', resolve: () => SnapshotRefSerde.shape}}
}}},
{name:"catalog",shape:{kind:'struct',denyUnknown:true,fields:{
  "operation": {shape: {kind: 'ref', resolve: () => CatalogOperationSerde.shape}},
  "snapshot": {shape: {kind: 'ref', resolve: () => SnapshotRefSerde.shape}}
}}},
{name:"shutdown",shape:{kind:'struct',denyUnknown:true,fields:{}}}
]});

export interface SnapshotInput {
  readonly "query": string;
  readonly "row": (RetrievalTraceRow | null);
}

export const SnapshotInputSerde: Serde<SnapshotInput> = defineSerde<SnapshotInput>({kind:'struct',denyUnknown:true,fields:{
  "query": {shape: {kind: 'string'}},
  "row": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => RetrievalTraceRowSerde.shape}}, required: true}
}});

export interface Response {
  readonly "protocolVersion": number;
  readonly "pluginId": string;
  readonly "packageKey": string;
  readonly "instanceId": string;
  readonly "requestId": string;
  readonly "body": ResponseBody;
}

export const ResponseSerde: Serde<Response> = defineSerde<Response>({kind:'struct',denyUnknown:true,fields:{
  "protocolVersion": {shape: {kind: 'u32'}},
  "pluginId": {shape: {kind: 'string'}},
  "packageKey": {shape: {kind: 'string'}},
  "instanceId": {shape: {kind: 'string'}},
  "requestId": {shape: {kind: 'string'}},
  "body": {shape: {kind: 'ref', resolve: () => ResponseBodySerde.shape}}
}});

export type ResponseBody =
  {readonly "kind": "initialized"; readonly "capability": string; readonly "version": number}
  | {readonly "kind": "noteTraceDecision"; readonly "decision": TraceDecision}
  | {readonly "kind": "catalogResult"; readonly "payload": SnapshotRef}
  | {readonly "kind": "shutdownComplete"};

export const ResponseBodySerde: Serde<ResponseBody> = defineSerde<ResponseBody>({kind:'enum',tag:"kind",variants:[
{name:"initialized",shape:{kind:'struct',denyUnknown:true,fields:{
  "capability": {shape: {kind: 'string'}},
  "version": {shape: {kind: 'u32'}}
}}},
{name:"noteTraceDecision",shape:{kind:'struct',denyUnknown:true,fields:{
  "decision": {shape: {kind: 'ref', resolve: () => TraceDecisionSerde.shape}}
}}},
{name:"catalogResult",shape:{kind:'struct',denyUnknown:true,fields:{
  "payload": {shape: {kind: 'ref', resolve: () => SnapshotRefSerde.shape}}
}}},
{name:"shutdownComplete",shape:{kind:'struct',denyUnknown:true,fields:{}}}
]});

export type TraceDecision =
  {readonly "status": "ready"; readonly "markSent": MarkSentCondition}
  | {readonly "status": "rejected"; readonly "reason": TraceRejection};

export const TraceDecisionSerde: Serde<TraceDecision> = defineSerde<TraceDecision>({kind:'enum',tag:"status",variants:[
{name:"ready",shape:{kind:'struct',denyUnknown:true,fields:{
  "markSent": {shape: {kind: 'ref', resolve: () => MarkSentConditionSerde.shape}}
}}},
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "reason": {shape: {kind: 'ref', resolve: () => TraceRejectionSerde.shape}}
}}}
]});


const ERROR_MESSAGES={FrameBudget:'native plugin frame exceeds its byte budget',InvalidFrame:'invalid native plugin JSON frame',InvalidEnvelope:'invalid literature plugin envelope',ResponseMismatch:'literature plugin response does not match its request',InvalidSnapshot:'invalid request-bound literature snapshot reference',InvalidDecision:'invalid literature trace decision'} as const;
export class ProtocolError extends Error{constructor(readonly code:keyof typeof ERROR_MESSAGES){super(ERROR_MESSAGES[code]);this.name='ProtocolError';}}
export function snapshotHandle(requestId:string):string{return 'note-trace-'+requestId+'.json';}
export function catalogInputHandle(requestId:string):string{return 'catalog-input-'+requestId+'.json';}
export function catalogResultHandle(requestId:string):string{return 'catalog-result-'+requestId+'.json';}
export function snapshotForRequest(request:Request,byteSize:bigint,sha256:string):SnapshotRef{return {relativeHandle:snapshotHandle(request.requestId),byteSize,sha256,packageKey:request.packageKey,instanceId:request.instanceId,requestId:request.requestId};}
export function catalogInputReference(request:Request,byteSize:bigint,sha256:string):SnapshotRef{return {...snapshotForRequest(request,byteSize,sha256),relativeHandle:catalogInputHandle(request.requestId)};}
export function catalogResultReference(request:Request,byteSize:bigint,sha256:string):SnapshotRef{return {...snapshotForRequest(request,byteSize,sha256),relativeHandle:catalogResultHandle(request.requestId)};}
function validateEnvelope(value:Request|Response):void{if(value.protocolVersion!==PROTOCOL_VERSION||value.pluginId!==PLUGIN_ID||!wire.validIdentity(value.packageKey,value.instanceId,value.requestId))throw new ProtocolError('InvalidEnvelope');}
function validateReference(value:SnapshotRef,handle:string,request:Request|Response):void{if(!snapshotMatches(value,handle,request.packageKey,request.instanceId,request.requestId))throw new ProtocolError('InvalidSnapshot');}
export function validateRequest(value:Request):void{
 validateEnvelope(value);if(value.body.kind==='decideNoteTrace')validateReference(value.body.snapshot,snapshotHandle(value.requestId),value);
 else if(value.body.kind==='catalog')validateReference(value.body.snapshot,catalogInputHandle(value.requestId),value);
}
export function validateResponse(value:Response):void{
 validateEnvelope(value);const body=value.body;
 if(body.kind==='initialized'&&(body.capability!==CAPABILITY_ID||body.version!==CAPABILITY_VERSION))throw new ProtocolError('InvalidEnvelope');
 if(body.kind==='noteTraceDecision'&&body.decision.status==='ready'&&!rustEqual(body.decision.markSent,ORIGINAL_MARK_SENT))throw new ProtocolError('InvalidDecision');
 if(body.kind==='catalogResult')validateReference(body.payload,catalogResultHandle(value.requestId),value);
}
export function responseForRequest(request:Request,body:ResponseBody):Response{return {protocolVersion:request.protocolVersion,pluginId:request.pluginId,packageKey:request.packageKey,instanceId:request.instanceId,requestId:request.requestId,body};}
export function validateResponseForRequest(response:Response,request:Request):void{
 validateRequest(request);validateResponse(response);const pairs:Record<string,string>={initialize:'initialized',decideNoteTrace:'noteTraceDecision',catalog:'catalogResult',shutdown:'shutdownComplete'};
 if(response.protocolVersion!==request.protocolVersion||response.pluginId!==request.pluginId||response.packageKey!==request.packageKey||response.instanceId!==request.instanceId||response.requestId!==request.requestId||response.body.kind!==pairs[request.body.kind])throw new ProtocolError('ResponseMismatch');
}
function mapped<T>(call:()=>T):T{try{return call();}catch(error){if(error instanceof wire.WireError)throw new ProtocolError(error.code);throw error;}}
export function encodeRequest(value:Request):Uint8Array{validateRequest(value);return mapped(()=>wire.encode(value,MAX_FRAME_BYTES,RequestSerde));}
export function decodeRequest(bytes:Uint8Array):Request{const value=mapped(()=>wire.decode(bytes,MAX_FRAME_BYTES,RequestSerde));validateRequest(value);return value;}
export function encodeResponse(value:Response):Uint8Array{validateResponse(value);return mapped(()=>wire.encode(value,MAX_FRAME_BYTES,ResponseSerde));}
export function decodeResponse(bytes:Uint8Array):Response{const value=mapped(()=>wire.decode(bytes,MAX_FRAME_BYTES,ResponseSerde));validateResponse(value);return value;}

export type {SnapshotRef} from "./native-snapshot.js";
export {SnapshotRefSerde} from "./native-snapshot.js";
