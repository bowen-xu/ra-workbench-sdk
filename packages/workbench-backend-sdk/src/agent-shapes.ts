/** Migrated from packages/agent-api/src/all.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";
import type {SkillIdentity} from "@research-assistant/agent-api";
import type {ContextSourceKind} from "@research-assistant/agent-api";
import type {ContextText} from "@research-assistant/agent-api";
import type {UserInput} from "@research-assistant/agent-api";
import type {TextElement} from "@research-assistant/agent-api";
import type {MentionTarget} from "@research-assistant/agent-api";
import type {EvidenceImage} from "@research-assistant/agent-api";

export const SkillIdentitySerde: Serde<SkillIdentity> = defineSerde<SkillIdentity>({kind:'struct',denyUnknown:true,fields:{
  "environment_id": {shape: {kind: 'string'}},
  "source_id": {shape: {kind: 'string'}},
  "revision": {shape: {kind: 'string'}}
}});

export const ContextSourceKindSerde: Serde<ContextSourceKind> = defineSerde<ContextSourceKind>({kind:'enum',variants:[
{name:"manuscript",shape:{kind:'unit'},unit:true},
{name:"paper",shape:{kind:'unit'},unit:true},
{name:"note",shape:{kind:'unit'},unit:true},
{name:"retrieval",shape:{kind:'unit'},unit:true},
{name:"userResource",shape:{kind:'unit'},unit:true}
]});

export const ContextTextSerde: Serde<ContextText> = defineSerde<ContextText>({kind:'struct',denyUnknown:true,fields:{
  "sourceId": {shape: {kind: 'string'}},
  "kind": {shape: {kind: 'ref', resolve: () => ContextSourceKindSerde.shape}},
  "resourceId": {shape: {kind: 'string'}},
  "revision": {shape: {kind: 'string'}},
  "anchor": {shape: {kind: 'option', item: {kind: 'string'}}},
  "text": {shape: {kind: 'string'}}
}});

export const UserInputSerde: Serde<UserInput> = defineSerde<UserInput>({kind:'enum',tag:"type",variants:[
{name:"text",shape:{kind:'struct',denyUnknown:true,fields:{
  "text": {shape: {kind: 'string'}},
  "textElements": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => TextElementSerde.shape}}, default: []}
}}},
{name:"skill",shape:{kind:'struct',denyUnknown:true,fields:{
  "name": {shape: {kind: 'string'}},
  "identity": {shape: {kind: 'ref', resolve: () => SkillIdentitySerde.shape}}
}}},
{name:"mention",shape:{kind:'struct',denyUnknown:true,fields:{
  "name": {shape: {kind: 'string'}},
  "target": {shape: {kind: 'ref', resolve: () => MentionTargetSerde.shape}}
}}},
{name:"annotation",shape:{kind:'struct',denyUnknown:true,fields:{
  "source": {shape: {kind: 'presentOption', item: {kind: 'string'}}, skipNone: true, default: null},
  "title": {shape: {kind: 'string'}},
  "text": {shape: {kind: 'string'}},
  "comment": {shape: {kind: 'string'}, default: ''},
  "image": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => EvidenceImageSerde.shape}}, skipNone: true, default: null},
  "displayText": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true, default: null}
}},aliases:["selection"]}
]});

export const TextElementSerde: Serde<TextElement> = defineSerde<TextElement>({kind:'struct',denyUnknown:true,fields:{
  "startUtf16": {shape: {kind: 'usize'}},
  "endUtf16": {shape: {kind: 'usize'}},
  "itemIndex": {shape: {kind: 'usize'}}
}});

export const MentionTargetSerde: Serde<MentionTarget> = defineSerde<MentionTarget>({kind:'enum',tag:"kind",variants:[
{name:"tool",shape:{kind:'struct',denyUnknown:true,fields:{
  "serverId": {shape: {kind: 'string'}},
  "environmentId": {shape: {kind: 'string'}},
  "revision": {shape: {kind: 'string'}}
}}},
{name:"file",shape:{kind:'struct',denyUnknown:true,fields:{
  "sourceId": {shape: {kind: 'string'}},
  "resourceId": {shape: {kind: 'string'}},
  "sourceUrl": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true, default: null},
  "revision": {shape: {kind: 'string'}, skipSerialize: true, default: ''}
}}}
]});

export const EvidenceImageSerde: Serde<EvidenceImage> = defineSerde<EvidenceImage>({kind:'struct',denyUnknown:true,fields:{
  "mediaType": {shape: {kind: 'string'}},
  "assetId": {shape: {kind: 'string'}},
  "captureId": {shape: {kind: 'uuid'}},
  "byteSize": {shape: {kind: 'usize'}}
}});

export type {SkillIdentity, ContextSourceKind, ContextText, UserInput, TextElement, MentionTarget, EvidenceImage} from '@research-assistant/agent-api';
