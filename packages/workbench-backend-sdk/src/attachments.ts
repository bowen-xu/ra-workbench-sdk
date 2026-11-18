/** Migrated from packages/workbench-native-sdk/src/attachments.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";
import {F64BitsV1, F64BitsV1Serde} from "./duplicate-review.js";

export const CAPABILITY_ID = "literature.attachments";

export const CAPABILITY_VERSION = 1;

export interface ReadingPosition {
  readonly "pageIndex": number;
  readonly "zoom": number;
  readonly "viewStateJson": (string | null);
}

export const ReadingPositionSerde: Serde<ReadingPosition> = defineSerde<ReadingPosition>({kind:'struct',denyUnknown:false,fields:{
  "pageIndex": {shape: {kind: 'i32'}},
  "zoom": {shape: {kind: 'f64'}},
  "viewStateJson": {shape: {kind: 'option', item: {kind: 'string'}}}
}});

export interface PageText {
  readonly "pageIndex": number;
  readonly "text": string;
}

export const PageTextSerde: Serde<PageText> = defineSerde<PageText>({kind:'struct',denyUnknown:false,fields:{
  "pageIndex": {shape: {kind: 'i32'}},
  "text": {shape: {kind: 'string'}}
}});

export interface AttachmentRemovalResult {
  readonly "fileStatus": string;
  readonly "warning": (string | null);
}

export const AttachmentRemovalResultSerde: Serde<AttachmentRemovalResult> = defineSerde<AttachmentRemovalResult>({kind:'struct',denyUnknown:false,fields:{
  "fileStatus": {shape: {kind: 'string'}},
  "warning": {shape: {kind: 'option', item: {kind: 'string'}}}
}});

export interface RenameAttachmentInputV1 {
  readonly "itemId": string;
  readonly "attachmentId": string;
  readonly "displayName": string;
}

export const RenameAttachmentInputV1Serde: Serde<RenameAttachmentInputV1> = defineSerde<RenameAttachmentInputV1>({kind:'struct',denyUnknown:true,fields:{
  "itemId": {shape: {kind: 'string'}},
  "attachmentId": {shape: {kind: 'string'}},
  "displayName": {shape: {kind: 'string'}}
}});

export interface SaveReadingStateInputV1 {
  readonly "itemId": string;
  readonly "attachmentId": string;
  readonly "pageIndex": number;
  readonly "zoom": F64BitsV1;
  readonly "viewStateJson": (string | null);
}

export const SaveReadingStateInputV1Serde: Serde<SaveReadingStateInputV1> = defineSerde<SaveReadingStateInputV1>({kind:'struct',denyUnknown:true,fields:{
  "itemId": {shape: {kind: 'string'}},
  "attachmentId": {shape: {kind: 'string'}},
  "pageIndex": {shape: {kind: 'i32'}},
  "zoom": {shape: {kind: 'ref', resolve: () => F64BitsV1Serde.shape}},
  "viewStateJson": {shape: {kind: 'option', item: {kind: 'string'}}}
}});

export type AttachmentPrepareInputV1 =
  {readonly "kind": "rename"; readonly "request": RenameAttachmentInputV1}
  | {readonly "kind": "saveReadingState"; readonly "request": SaveReadingStateInputV1};

export const AttachmentPrepareInputV1Serde: Serde<AttachmentPrepareInputV1> = defineSerde<AttachmentPrepareInputV1>({kind:'enum',tag:"kind",variants:[
{name:"rename",shape:{kind:'struct',denyUnknown:true,fields:{
  "request": {shape: {kind: 'ref', resolve: () => RenameAttachmentInputV1Serde.shape}}
}}},
{name:"saveReadingState",shape:{kind:'struct',denyUnknown:true,fields:{
  "request": {shape: {kind: 'ref', resolve: () => SaveReadingStateInputV1Serde.shape}}
}}}
]});

export type AttachmentPlanV1 =
  {readonly "kind": "rename"; readonly "request": RenameAttachmentInputV1; readonly "displayName": string}
  | {readonly "kind": "saveReadingState"; readonly "request": SaveReadingStateInputV1; readonly "boundedZoom": F64BitsV1};

export const AttachmentPlanV1Serde: Serde<AttachmentPlanV1> = defineSerde<AttachmentPlanV1>({kind:'enum',tag:"kind",variants:[
{name:"rename",shape:{kind:'struct',denyUnknown:true,fields:{
  "request": {shape: {kind: 'ref', resolve: () => RenameAttachmentInputV1Serde.shape}},
  "displayName": {shape: {kind: 'string'}}
}}},
{name:"saveReadingState",shape:{kind:'struct',denyUnknown:true,fields:{
  "request": {shape: {kind: 'ref', resolve: () => SaveReadingStateInputV1Serde.shape}},
  "boundedZoom": {shape: {kind: 'ref', resolve: () => F64BitsV1Serde.shape}}
}}}
]});

export type AttachmentRejectionV1 =
  "invalidAttachmentName"
  | "invalidReaderViewState";

export const AttachmentRejectionV1Serde: Serde<AttachmentRejectionV1> = defineSerde<AttachmentRejectionV1>({kind:'stringEnum',shape:{kind:'enum',variants:[
{name:"invalidAttachmentName",shape:{kind:'unit'},unit:true},
{name:"invalidReaderViewState",shape:{kind:'unit'},unit:true}
]}});

export type AttachmentPreparationV1 =
  {readonly "status": "ready"; readonly "plan": AttachmentPlanV1}
  | {readonly "status": "rejected"; readonly "input": AttachmentPrepareInputV1; readonly "reason": AttachmentRejectionV1};

export const AttachmentPreparationV1Serde: Serde<AttachmentPreparationV1> = defineSerde<AttachmentPreparationV1>({kind:'enum',tag:"status",variants:[
{name:"ready",shape:{kind:'struct',denyUnknown:true,fields:{
  "plan": {shape: {kind: 'ref', resolve: () => AttachmentPlanV1Serde.shape}}
}}},
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => AttachmentPrepareInputV1Serde.shape}},
  "reason": {shape: {kind: 'ref', resolve: () => AttachmentRejectionV1Serde.shape}}
}}}
]});


export function attachmentRejectionCode(value: AttachmentRejectionV1): string {
  return value === 'invalidAttachmentName' ? 'attachment_name_invalid' : 'invalid_input';
}
export function attachmentRejectionMessage(value: AttachmentRejectionV1): string {
  return value === 'invalidAttachmentName' ? '附件名称不能为空、超过 255 个字符或包含控制字符' : '阅读位置不是有效的 ReaderViewStateV2';
}

/** Original AttachmentRejectionV1::code literal mapping. */
export function attachmentRejectionV1Code(value: AttachmentRejectionV1): string {
  if (value === "invalidAttachmentName") return "attachment_name_invalid";
  if (value === "invalidReaderViewState") return "invalid_input";
  throw new Error('invalid AttachmentRejectionV1');
}

/** Original AttachmentRejectionV1::message literal mapping. */
export function attachmentRejectionV1Message(value: AttachmentRejectionV1): string {
  if (value === "invalidAttachmentName") return "附件名称不能为空、超过 255 个字符或包含控制字符";
  if (value === "invalidReaderViewState") return "阅读位置不是有效的 ReaderViewStateV2";
  throw new Error('invalid AttachmentRejectionV1');
}
