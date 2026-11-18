/** Migrated from packages/workbench-native-sdk/src/browser_capture.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";
import {type PreparedDoi, PreparedDoiSerde} from "./catalog-save.js";
import {type CatalogSaveOutcome, CatalogSaveOutcomeSerde} from "./catalog-save.js";

export const CAPABILITY_ID = "literature.browser-capture";

export const CAPABILITY_VERSION = 1;

export const MAX_METADATA_BYTES = 1024 * 1024;

export const MAX_PDF_BYTES = 64 * 1024 * 1024;

export interface PdfObservationV1 {
  readonly "byteSize": bigint;
  readonly "startsWithPdf": boolean;
  readonly "sha256": string;
}

export const PdfObservationV1Serde: Serde<PdfObservationV1> = defineSerde<PdfObservationV1>({kind:'struct',denyUnknown:true,fields:{
  "byteSize": {shape: {kind: 'usize'}},
  "startsWithPdf": {shape: {kind: 'bool'}},
  "sha256": {shape: {kind: 'string'}}
}});

export type BrowserCaptureInputV1 =
  {readonly "kind": "items"; readonly "scope": string; readonly "payload": JsonValue; readonly "doi": readonly (PreparedDoi)[]}
  | {readonly "kind": "snapshot"; readonly "scope": string; readonly "payload": JsonValue}
  | {readonly "kind": "attachment"; readonly "scope": string; readonly "sessionId": string; readonly "metadata": JsonValue; readonly "pdf": PdfObservationV1}
  | {readonly "kind": "standalone"; readonly "scope": string; readonly "sessionId": string; readonly "metadata": JsonValue; readonly "pdf": PdfObservationV1}
  | {readonly "kind": "sessionStatus"; readonly "scope": string; readonly "sessionId": string}
  | {readonly "kind": "updateSession"; readonly "scope": string; readonly "payload": JsonValue}
  | {readonly "kind": "recognizedItem"; readonly "scope": string; readonly "payload": JsonValue}
  | {readonly "kind": "selectedLibrary"; }
  | {readonly "kind": "clientHostnames"; }
  | {readonly "kind": "delaySync"; }
  | {readonly "kind": "attachmentResolvers"; }
  | {readonly "kind": "unsupported"; };

export const BrowserCaptureInputV1Serde: Serde<BrowserCaptureInputV1> = defineSerde<BrowserCaptureInputV1>({kind:'enum',tag:"kind",variants:[
{name:"items",shape:{kind:'struct',denyUnknown:true,fields:{
  "scope": {shape: {kind: 'string'}},
  "payload": {shape: {kind: 'json'}},
  "doi": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => PreparedDoiSerde.shape}}}
}}},
{name:"snapshot",shape:{kind:'struct',denyUnknown:true,fields:{
  "scope": {shape: {kind: 'string'}},
  "payload": {shape: {kind: 'json'}}
}}},
{name:"attachment",shape:{kind:'struct',denyUnknown:true,fields:{
  "scope": {shape: {kind: 'string'}},
  "sessionId": {shape: {kind: 'string'}},
  "metadata": {shape: {kind: 'json'}},
  "pdf": {shape: {kind: 'ref', resolve: () => PdfObservationV1Serde.shape}}
}}},
{name:"standalone",shape:{kind:'struct',denyUnknown:true,fields:{
  "scope": {shape: {kind: 'string'}},
  "sessionId": {shape: {kind: 'string'}},
  "metadata": {shape: {kind: 'json'}},
  "pdf": {shape: {kind: 'ref', resolve: () => PdfObservationV1Serde.shape}}
}}},
{name:"sessionStatus",shape:{kind:'struct',denyUnknown:true,fields:{
  "scope": {shape: {kind: 'string'}},
  "sessionId": {shape: {kind: 'string'}}
}}},
{name:"updateSession",shape:{kind:'struct',denyUnknown:true,fields:{
  "scope": {shape: {kind: 'string'}},
  "payload": {shape: {kind: 'json'}}
}}},
{name:"recognizedItem",shape:{kind:'struct',denyUnknown:true,fields:{
  "scope": {shape: {kind: 'string'}},
  "payload": {shape: {kind: 'json'}}
}}},
{name:"selectedLibrary",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"clientHostnames",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"delaySync",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"attachmentResolvers",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"unsupported",shape:{kind:'struct',denyUnknown:true,fields:{

}}}
]});

export type CaptureRejectionV1 =
  "invalidInput"
  | "unsupported";

export const CaptureRejectionV1Serde: Serde<CaptureRejectionV1> = defineSerde<CaptureRejectionV1>({kind:'enum',variants:[
{name:"invalidInput",shape:{kind:'unit'},unit:true},
{name:"unsupported",shape:{kind:'unit'},unit:true}
]});

export interface CaptureIdentifierV1 {
  readonly "kind": string;
  readonly "normalized": string;
  readonly "display": string;
}

export const CaptureIdentifierV1Serde: Serde<CaptureIdentifierV1> = defineSerde<CaptureIdentifierV1>({kind:'struct',denyUnknown:true,fields:{
  "kind": {shape: {kind: 'string'}},
  "normalized": {shape: {kind: 'string'}},
  "display": {shape: {kind: 'string'}}
}});

export interface PreparedCaptureItemV1 {
  readonly "externalId": string;
  readonly "raw": JsonValue;
  readonly "save": CatalogSaveOutcome;
  readonly "identifiers": readonly (SerdeResult<CaptureIdentifierV1, CaptureRejectionV1>)[];
  readonly "sourceReference": JsonValue;
  readonly "receipt": CaptureItemReceiptFieldsV1;
}

export const PreparedCaptureItemV1Serde: Serde<PreparedCaptureItemV1> = defineSerde<PreparedCaptureItemV1>({kind:'struct',denyUnknown:true,fields:{
  "externalId": {shape: {kind: 'string'}},
  "raw": {shape: {kind: 'json'}},
  "save": {shape: {kind: 'ref', resolve: () => CatalogSaveOutcomeSerde.shape}},
  "identifiers": {shape: {kind: 'array', item: {kind:'enum',variants:[{name:'Ok',shape:{kind: 'ref', resolve: () => CaptureIdentifierV1Serde.shape}},{name:'Err',shape:{kind: 'ref', resolve: () => CaptureRejectionV1Serde.shape}}]}}},
  "sourceReference": {shape: {kind: 'json'}},
  "receipt": {shape: {kind: 'ref', resolve: () => CaptureItemReceiptFieldsV1Serde.shape}}
}});

export interface CaptureItemReceiptFieldsV1 {
  readonly "id": JsonValue;
  readonly "itemType": string;
  readonly "title": string;
  readonly "warnings": readonly (JsonValue)[];
}

export const CaptureItemReceiptFieldsV1Serde: Serde<CaptureItemReceiptFieldsV1> = defineSerde<CaptureItemReceiptFieldsV1>({kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'json'}},
  "itemType": {shape: {kind: 'string'}},
  "title": {shape: {kind: 'string'}},
  "warnings": {shape: {kind: 'array', item: {kind: 'json'}}}
}});

export interface PreparedCaptureV1 {
  readonly "sessionId": string;
  readonly "operation": string;
  readonly "payloadJson": string;
  readonly "requestSha256": string;
  readonly "items": readonly (PreparedCaptureItemV1)[];
}

export const PreparedCaptureV1Serde: Serde<PreparedCaptureV1> = defineSerde<PreparedCaptureV1>({kind:'struct',denyUnknown:true,fields:{
  "sessionId": {shape: {kind: 'string'}},
  "operation": {shape: {kind: 'string'}},
  "payloadJson": {shape: {kind: 'string'}},
  "requestSha256": {shape: {kind: 'string'}},
  "items": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => PreparedCaptureItemV1Serde.shape}}}
}});

export interface PreparedCaptureAttachmentV1 {
  readonly "originalId": JsonValue;
  readonly "sessionId": string;
  readonly "externalId": string;
  readonly "parentExternalId": string;
  readonly "metadataJson": string;
  readonly "requestSha256": string;
  readonly "displayName": string;
  readonly "sourceUrl": string;
}

export const PreparedCaptureAttachmentV1Serde: Serde<PreparedCaptureAttachmentV1> = defineSerde<PreparedCaptureAttachmentV1>({kind:'struct',denyUnknown:true,fields:{
  "originalId": {shape: {kind: 'json'}},
  "sessionId": {shape: {kind: 'string'}},
  "externalId": {shape: {kind: 'string'}},
  "parentExternalId": {shape: {kind: 'string'}},
  "metadataJson": {shape: {kind: 'string'}},
  "requestSha256": {shape: {kind: 'string'}},
  "displayName": {shape: {kind: 'string'}},
  "sourceUrl": {shape: {kind: 'string'}}
}});

export interface PreparedStandaloneCaptureV1 {
  readonly "attachment": PreparedCaptureAttachmentV1;
  readonly "save": CatalogSaveOutcome;
  readonly "raw": JsonValue;
  readonly "sourceReference": JsonValue;
}

export const PreparedStandaloneCaptureV1Serde: Serde<PreparedStandaloneCaptureV1> = defineSerde<PreparedStandaloneCaptureV1>({kind:'struct',denyUnknown:true,fields:{
  "attachment": {shape: {kind: 'ref', resolve: () => PreparedCaptureAttachmentV1Serde.shape}},
  "save": {shape: {kind: 'ref', resolve: () => CatalogSaveOutcomeSerde.shape}},
  "raw": {shape: {kind: 'json'}},
  "sourceReference": {shape: {kind: 'json'}}
}});

export type SessionProjectionV1 =
  "full"
  | "sessionId"
  | "null";

export const SessionProjectionV1Serde: Serde<SessionProjectionV1> = defineSerde<SessionProjectionV1>({kind:'enum',variants:[
{name:"full",shape:{kind:'unit'},unit:true},
{name:"sessionId",shape:{kind:'unit'},unit:true},
{name:"null",shape:{kind:'unit'},unit:true}
]});

export type BrowserCapturePreparationV1 =
  {readonly "kind": "capture"; readonly "plan": PreparedCaptureV1}
  | {readonly "kind": "attachment"; readonly "plan": PreparedCaptureAttachmentV1}
  | {readonly "kind": "standalone"; readonly "plan": PreparedStandaloneCaptureV1}
  | {readonly "kind": "session"; readonly "sessionId": string; readonly "projection": SessionProjectionV1}
  | {readonly "kind": "value"; readonly "value": JsonValue}
  | {readonly "kind": "rejected"; readonly "reason": CaptureRejectionV1};

export const BrowserCapturePreparationV1Serde: Serde<BrowserCapturePreparationV1> = defineSerde<BrowserCapturePreparationV1>({kind:'enum',tag:"kind",variants:[
{name:"capture",shape:{kind:'struct',denyUnknown:true,fields:{
  "plan": {shape: {kind: 'ref', resolve: () => PreparedCaptureV1Serde.shape}}
}}},
{name:"attachment",shape:{kind:'struct',denyUnknown:true,fields:{
  "plan": {shape: {kind: 'ref', resolve: () => PreparedCaptureAttachmentV1Serde.shape}}
}}},
{name:"standalone",shape:{kind:'struct',denyUnknown:true,fields:{
  "plan": {shape: {kind: 'ref', resolve: () => PreparedStandaloneCaptureV1Serde.shape}}
}}},
{name:"session",shape:{kind:'struct',denyUnknown:true,fields:{
  "sessionId": {shape: {kind: 'string'}},
  "projection": {shape: {kind: 'ref', resolve: () => SessionProjectionV1Serde.shape}}
}}},
{name:"value",shape:{kind:'struct',denyUnknown:true,fields:{
  "value": {shape: {kind: 'json'}}
}}},
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "reason": {shape: {kind: 'ref', resolve: () => CaptureRejectionV1Serde.shape}}
}}}
]});



/** Original thiserror Display messages, without platform ownership. */
export function captureRejectionV1Message(value:CaptureRejectionV1):string{
 if(value==="invalidInput")return "Invalid browser capture request";
 if(value==="unsupported")return "This connector capability is not supported";
 throw new Error('invalid CaptureRejectionV1');
}
