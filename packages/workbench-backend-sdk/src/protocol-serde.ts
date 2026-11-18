/** Migrated from packages/workbench-native-sdk/src/protocol.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";
import type {Request} from "./protocol.js";
import type {RequestBody} from "./protocol.js";
import type {Response} from "./protocol.js";
import type {ResponseBody} from "./protocol.js";
import type {PreviewOutcome} from "./protocol.js";
import type {ImportPreview} from "./protocol.js";
import type {PreviewFailure} from "./protocol.js";
import type {PreviewErrorCode} from "./protocol.js";
import type {ProtocolError} from "./protocol.js";

export const PROTOCOL_VERSION = 1;

export const PLUGIN_ID = "writing_projects";

export const CAPABILITY_ID = "writing.import-preview";

export const MAX_FRAME_BYTES = 64 * 1024 * 1024;

export const MAX_ERROR_BYTES = 16 * 1024;

export const RequestSerde: Serde<Request> = defineSerde<Request>({kind:'struct',denyUnknown:true,fields:{
  "protocolVersion": {shape: {kind: 'u32'}},
  "pluginId": {shape: {kind: 'string'}},
  "packageKey": {shape: {kind: 'string'}},
  "instanceId": {shape: {kind: 'string'}},
  "requestId": {shape: {kind: 'string'}},
  "body": {shape: {kind: 'ref', resolve: () => RequestBodySerde.shape}}
}});

export const RequestBodySerde: Serde<RequestBody> = defineSerde<RequestBody>({kind:'enum',denyUnknown:true,tag:"kind",variants:[
{name:"initialize",shape:{kind:'unit'},unit:true},
{name:"previewImport",shape:{kind:'struct',denyUnknown:true,fields:{
  "sourcePath": {shape: {kind: 'string'}}
}}},
{name:"shutdown",shape:{kind:'unit'},unit:true}
]});

export const ResponseSerde: Serde<Response> = defineSerde<Response>({kind:'struct',denyUnknown:true,fields:{
  "protocolVersion": {shape: {kind: 'u32'}},
  "pluginId": {shape: {kind: 'string'}},
  "packageKey": {shape: {kind: 'string'}},
  "instanceId": {shape: {kind: 'string'}},
  "requestId": {shape: {kind: 'string'}},
  "body": {shape: {kind: 'ref', resolve: () => ResponseBodySerde.shape}}
}});

export const ResponseBodySerde: Serde<ResponseBody> = defineSerde<ResponseBody>({kind:'enum',denyUnknown:true,tag:"kind",variants:[
{name:"initialized",shape:{kind:'struct',denyUnknown:true,fields:{
  "capability": {shape: {kind: 'string'}},
  "version": {shape: {kind: 'u32'}}
}}},
{name:"previewImportResult",shape:{kind:'struct',denyUnknown:true,fields:{
  "outcome": {shape: {kind: 'ref', resolve: () => PreviewOutcomeSerde.shape}}
}}},
{name:"shutdownComplete",shape:{kind:'unit'},unit:true}
]});

export const PreviewOutcomeSerde: Serde<PreviewOutcome> = defineSerde<PreviewOutcome>({kind:'enum',tag:"status",variants:[
{name:"success",shape:{kind:'struct',denyUnknown:true,fields:{
  "preview": {shape: {kind: 'ref', resolve: () => ImportPreviewSerde.shape}}
}}},
{name:"failure",shape:{kind:'struct',denyUnknown:true,fields:{
  "error": {shape: {kind: 'ref', resolve: () => PreviewFailureSerde.shape}}
}}}
]});

export const ImportPreviewSerde: Serde<ImportPreview> = defineSerde<ImportPreview>({kind:'struct',denyUnknown:true,fields:{
  "fileCount": {shape: {kind: 'u64'}},
  "byteSize": {shape: {kind: 'u64'}},
  "rootCandidates": {shape: {kind: 'array', item: {kind: 'string'}}}
}});

export const PreviewFailureSerde: Serde<PreviewFailure> = defineSerde<PreviewFailure>({kind:'struct',denyUnknown:true,fields:{
  "code": {shape: {kind: 'ref', resolve: () => PreviewErrorCodeSerde.shape}},
  "message": {shape: {kind: 'string'}}
}});

export const PreviewErrorCodeSerde: Serde<PreviewErrorCode> = defineSerde<PreviewErrorCode>({kind:'enum',variants:[
{name:"invalid_input",shape:{kind:'unit'},unit:true},
{name:"unsafe_path",shape:{kind:'unit'},unit:true},
{name:"file_too_large",shape:{kind:'unit'},unit:true},
{name:"storage_error",shape:{kind:'unit'},unit:true}
]});

export const ProtocolErrorSerde: Serde<ProtocolError> = defineSerde<ProtocolError>({kind:'enum',variants:[
{name:"FrameBudget",shape:{kind:'unit'},unit:true},
{name:"InvalidFrame",shape:{kind:'unit'},unit:true},
{name:"InvalidEnvelope",shape:{kind:'unit'},unit:true},
{name:"ResponseMismatch",shape:{kind:'unit'},unit:true},
{name:"ErrorBudget",shape:{kind:'unit'},unit:true},
{name:"InvalidPreview",shape:{kind:'unit'},unit:true}
]});
