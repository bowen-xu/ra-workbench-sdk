/** Migrated from packages/workbench-native-sdk/src/reading_units.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";

export const CAPABILITY_ID = "literature.reading-units";

export const CAPABILITY_VERSION = 1;

export interface StructuredReadingUnitDraft {
  readonly "id": (string | null);
  readonly "projectId": (string | null);
  readonly "paperId": (string | null);
  readonly "unitKind": string;
  readonly "title": string;
  readonly "body": string;
  readonly "epistemicRole": string;
  readonly "anchorId": (string | null);
  readonly "evidenceStance": (string | null);
  readonly "evidenceRationale": (string | null);
  readonly "expectedRevision": (bigint | null);
  readonly "changeReason": (string | null);
}

export const StructuredReadingUnitDraftSerde: Serde<StructuredReadingUnitDraft> = defineSerde<StructuredReadingUnitDraft>({kind:'struct',denyUnknown:false,fields:{
  "id": {shape: {kind: 'option', item: {kind: 'string'}}},
  "projectId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "paperId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "unitKind": {shape: {kind: 'string'}},
  "title": {shape: {kind: 'string'}},
  "body": {shape: {kind: 'string'}},
  "epistemicRole": {shape: {kind: 'string'}},
  "anchorId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "evidenceStance": {shape: {kind: 'option', item: {kind: 'string'}}},
  "evidenceRationale": {shape: {kind: 'option', item: {kind: 'string'}}},
  "expectedRevision": {shape: {kind: 'option', item: {kind: 'i64'}}},
  "changeReason": {shape: {kind: 'option', item: {kind: 'string'}}}
}});

export interface StructuredReadingUnit {
  readonly "templateField": (ReadingUnitTemplateField | null);
  readonly "id": string;
  readonly "projectId": (string | null);
  readonly "projectTitle": (string | null);
  readonly "paperId": (string | null);
  readonly "paperTitle": (string | null);
  readonly "unitKind": string;
  readonly "title": string;
  readonly "body": string;
  readonly "provenanceKind": string;
  readonly "epistemicRole": string;
  readonly "revision": bigint;
  readonly "evidenceCount": bigint;
  readonly "createdAt": string;
  readonly "updatedAt": string;
}

export const StructuredReadingUnitSerde: Serde<StructuredReadingUnit> = defineSerde<StructuredReadingUnit>({kind:'struct',denyUnknown:false,fields:{
  "templateField": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => ReadingUnitTemplateFieldSerde.shape}}, skipNone: true},
  "id": {shape: {kind: 'string'}},
  "projectId": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true},
  "projectTitle": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true},
  "paperId": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true},
  "paperTitle": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true},
  "unitKind": {shape: {kind: 'string'}},
  "title": {shape: {kind: 'string'}},
  "body": {shape: {kind: 'string'}},
  "provenanceKind": {shape: {kind: 'string'}},
  "epistemicRole": {shape: {kind: 'string'}},
  "revision": {shape: {kind: 'i64'}},
  "evidenceCount": {shape: {kind: 'i64'}},
  "createdAt": {shape: {kind: 'string'}},
  "updatedAt": {shape: {kind: 'string'}}
}});

export interface ReadingUnitTemplateField {
  readonly "portraitCandidateId": string;
  readonly "fieldId": string;
}

export const ReadingUnitTemplateFieldSerde: Serde<ReadingUnitTemplateField> = defineSerde<ReadingUnitTemplateField>({kind:'struct',denyUnknown:true,fields:{
  "portraitCandidateId": {shape: {kind: 'string'}},
  "fieldId": {shape: {kind: 'string'}}
}});

export type ReadingUnitRequestV1 =
  {readonly "kind": "list"; readonly "projectId": (string | null); readonly "paperId": (string | null)}
  | {readonly "kind": "save"; readonly "draft": StructuredReadingUnitDraft};

export const ReadingUnitRequestV1Serde: Serde<ReadingUnitRequestV1> = defineSerde<ReadingUnitRequestV1>({kind:'enum',tag:"kind",variants:[
{name:"list",shape:{kind:'struct',denyUnknown:true,fields:{
  "projectId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "paperId": {shape: {kind: 'option', item: {kind: 'string'}}}
}}},
{name:"save",shape:{kind:'struct',denyUnknown:true,fields:{
  "draft": {shape: {kind: 'ref', resolve: () => StructuredReadingUnitDraftSerde.shape}}
}}}
]});

export type ReadingUnitRejectionV1 =
  "emptyBody"
  | "titleTooLong"
  | "unitKind"
  | "epistemicRole"
  | "evidenceStance"
  | "newExpectedRevision";

export const ReadingUnitRejectionV1Serde: Serde<ReadingUnitRejectionV1> = defineSerde<ReadingUnitRejectionV1>({kind:'stringEnum',shape:{kind:'enum',variants:[
{name:"emptyBody",shape:{kind:'unit'},unit:true},
{name:"titleTooLong",shape:{kind:'unit'},unit:true},
{name:"unitKind",shape:{kind:'unit'},unit:true},
{name:"epistemicRole",shape:{kind:'unit'},unit:true},
{name:"evidenceStance",shape:{kind:'unit'},unit:true},
{name:"newExpectedRevision",shape:{kind:'unit'},unit:true}
]}});

export interface ReadingUnitRulesV1 {
  readonly "provenanceKind": string;
  readonly "objectKind": string;
  readonly "editorKind": string;
  readonly "changeReason": string;
  readonly "initialRevision": bigint;
  readonly "newExpectedRejection": (ReadingUnitRejectionV1 | null);
}

export const ReadingUnitRulesV1Serde: Serde<ReadingUnitRulesV1> = defineSerde<ReadingUnitRulesV1>({kind:'struct',denyUnknown:true,fields:{
  "provenanceKind": {shape: {kind: 'string'}},
  "objectKind": {shape: {kind: 'string'}},
  "editorKind": {shape: {kind: 'string'}},
  "changeReason": {shape: {kind: 'string'}},
  "initialRevision": {shape: {kind: 'i64'}},
  "newExpectedRejection": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => ReadingUnitRejectionV1Serde.shape}}}
}});

export type ReadingUnitPlanV1 =
  {readonly "kind": "list"; readonly "projectId": (string | null); readonly "paperId": (string | null)}
  | {readonly "kind": "save"; readonly "draft": StructuredReadingUnitDraft; readonly "title": string; readonly "body": string; readonly "evidenceStance": string; readonly "evidenceRationale": string; readonly "rules": ReadingUnitRulesV1};

export const ReadingUnitPlanV1Serde: Serde<ReadingUnitPlanV1> = defineSerde<ReadingUnitPlanV1>({kind:'enum',tag:"kind",variants:[
{name:"list",shape:{kind:'struct',denyUnknown:true,fields:{
  "projectId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "paperId": {shape: {kind: 'option', item: {kind: 'string'}}}
}}},
{name:"save",shape:{kind:'struct',denyUnknown:true,fields:{
  "draft": {shape: {kind: 'ref', resolve: () => StructuredReadingUnitDraftSerde.shape}},
  "title": {shape: {kind: 'string'}},
  "body": {shape: {kind: 'string'}},
  "evidenceStance": {shape: {kind: 'string'}},
  "evidenceRationale": {shape: {kind: 'string'}},
  "rules": {shape: {kind: 'ref', resolve: () => ReadingUnitRulesV1Serde.shape}}
}}}
]});

export type ReadingUnitPreparationV1 =
  {readonly "status": "ready"; readonly "plan": ReadingUnitPlanV1}
  | {readonly "status": "rejected"; readonly "input": ReadingUnitRequestV1; readonly "reason": ReadingUnitRejectionV1};

export const ReadingUnitPreparationV1Serde: Serde<ReadingUnitPreparationV1> = defineSerde<ReadingUnitPreparationV1>({kind:'enum',tag:"status",variants:[
{name:"ready",shape:{kind:'struct',denyUnknown:true,fields:{
  "plan": {shape: {kind: 'ref', resolve: () => ReadingUnitPlanV1Serde.shape}}
}}},
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => ReadingUnitRequestV1Serde.shape}},
  "reason": {shape: {kind: 'ref', resolve: () => ReadingUnitRejectionV1Serde.shape}}
}}}
]});

/** Original ReadingUnitRejectionV1::message literal mapping. */
export function readingUnitRejectionV1Message(value: ReadingUnitRejectionV1): string {
  if (value === "emptyBody") return "阅读单元内容不能为空";
  if (value === "titleTooLong") return "阅读单元标题不能超过 240 个字符";
  if (value === "unitKind") return "不支持的阅读单元类型";
  if (value === "epistemicRole") return "不支持的认识角色";
  if (value === "evidenceStance") return "不支持的证据关系";
  if (value === "newExpectedRevision") return "新建阅读单元不能指定 expectedRevision";
  throw new Error('invalid ReadingUnitRejectionV1');
}

export * as accepted from "./reading-units/accepted.js";
