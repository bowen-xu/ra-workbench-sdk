import {bibliographyErrorMessage} from '../writing-bibliography.js';
/** Migrated from packages/workbench-native-sdk/src/writing_bibliography/mutation.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "../json-wire.js";
import type {SerdeResult, Serde, Shape} from "../serde.js";
import {defineSerde} from "../serde.js";
import {type BibliographyError, BibliographyErrorSerde} from "../writing-bibliography.js";
import {type CitationSearchHit, CitationSearchHitSerde} from "../catalog/bibliography.js";
import {type ProjectBibliographyEntry, ProjectBibliographyEntrySerde} from "../writing-bibliography.js";
import {type CitationCandidate, CitationCandidateSerde} from "../writing-bibliography.js";

export type Rejection =
  {readonly "kind": "invalidManuscript"}
  | {readonly "kind": "bibliography"; readonly "cause": BibliographyError}
  | {readonly "kind": "managedBibliography"; readonly "cause": string}
  | {readonly "kind": "fileConflict"}
  | {readonly "kind": "citationSourceNotFound"}
  | {readonly "kind": "literatureUnavailable"};

export const RejectionSerde: Serde<Rejection> = defineSerde<Rejection>({kind:'enum',tag:"kind",content:"cause",variants:[
{name:"invalidManuscript",shape:{kind:'unit'},unit:true},
{name:"bibliography",shape:{kind: 'ref', resolve: () => BibliographyErrorSerde.shape}},
{name:"managedBibliography",shape:{kind: 'string'}},
{name:"fileConflict",shape:{kind:'unit'},unit:true},
{name:"citationSourceNotFound",shape:{kind:'unit'},unit:true},
{name:"literatureUnavailable",shape:{kind:'unit'},unit:true}
]});

export type Input =
  {readonly "phase": "prepareSearch"; readonly "scope": string; readonly "libraryAvailable": boolean}
  | {readonly "phase": "projectSearch"; readonly "hits": readonly (CitationSearchHit)[]}
  | {readonly "phase": "validateDraft"; readonly "draft": JsonValue}
  | {readonly "phase": "selectUpdate"; readonly "entryId": string; readonly "entries": readonly (ProjectBibliographyEntry)[]; readonly "draft": JsonValue; readonly "libraryAvailable": boolean}
  | {readonly "phase": "update"; readonly "key": string; readonly "current": string; readonly "linked": (string | null); readonly "expected": string; readonly "selected": JsonValue; readonly "patch": Readonly<Record<string, JsonValue>>}
  | {readonly "phase": "selectLink"; readonly "entryId": string; readonly "itemId": string}
  | {readonly "phase": "bindKey"; readonly "requested": (string | null); readonly "imported": (string | null); readonly "pinned": (string | null); readonly "occupied": readonly (string)[]}
  | {readonly "phase": "removeKeys"; readonly "keys": readonly (string)[]; readonly "used": readonly (string)[]};

export const InputSerde: Serde<Input> = defineSerde<Input>({kind:'enum',tag:"phase",variants:[
{name:"prepareSearch",shape:{kind:'struct',denyUnknown:true,fields:{
  "scope": {shape: {kind: 'string'}},
  "libraryAvailable": {shape: {kind: 'bool'}}
}}},
{name:"projectSearch",shape:{kind:'struct',denyUnknown:true,fields:{
  "hits": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => CitationSearchHitSerde.shape}}}
}}},
{name:"validateDraft",shape:{kind:'struct',denyUnknown:true,fields:{
  "draft": {shape: {kind: 'json'}}
}}},
{name:"selectUpdate",shape:{kind:'struct',denyUnknown:true,fields:{
  "entryId": {shape: {kind: 'string'}},
  "entries": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => ProjectBibliographyEntrySerde.shape}}},
  "draft": {shape: {kind: 'json'}},
  "libraryAvailable": {shape: {kind: 'bool'}}
}}},
{name:"update",shape:{kind:'struct',denyUnknown:true,fields:{
  "key": {shape: {kind: 'string'}},
  "current": {shape: {kind: 'string'}},
  "linked": {shape: {kind: 'option', item: {kind: 'string'}}, required: true},
  "expected": {shape: {kind: 'string'}},
  "selected": {shape: {kind: 'json'}},
  "patch": {shape: {kind: 'map', item: {kind: 'json'}}}
}}},
{name:"selectLink",shape:{kind:'struct',denyUnknown:true,fields:{
  "entryId": {shape: {kind: 'string'}},
  "itemId": {shape: {kind: 'string'}}
}}},
{name:"bindKey",shape:{kind:'struct',denyUnknown:true,fields:{
  "requested": {shape: {kind: 'option', item: {kind: 'string'}}, required: true},
  "imported": {shape: {kind: 'option', item: {kind: 'string'}}, required: true},
  "pinned": {shape: {kind: 'option', item: {kind: 'string'}}, required: true},
  "occupied": {shape: {kind: 'array', item: {kind: 'string'}}}
}}},
{name:"removeKeys",shape:{kind:'struct',denyUnknown:true,fields:{
  "keys": {shape: {kind: 'array', item: {kind: 'string'}}},
  "used": {shape: {kind: 'array', item: {kind: 'string'}}}
}}}
]});

export type Decision =
  {readonly "kind": "searchScope"; readonly "projectOnly": boolean}
  | {readonly "kind": "candidates"; readonly "items": readonly (CitationCandidate)[]}
  | {readonly "kind": "accepted"}
  | {readonly "kind": "updateSelection"; readonly "selected": JsonValue; readonly "patch": Readonly<Record<string, JsonValue>>}
  | {readonly "kind": "text"; readonly "text": string}
  | {readonly "kind": "link"; readonly "source": (string | null)}
  | {readonly "kind": "key"; readonly "key": string}
  | {readonly "kind": "remove"; readonly "keys": readonly (string)[]}
  | {readonly "kind": "rejected"; readonly "reason": Rejection};

export const DecisionSerde: Serde<Decision> = defineSerde<Decision>({kind:'enum',tag:"kind",variants:[
{name:"searchScope",shape:{kind:'struct',denyUnknown:true,fields:{
  "projectOnly": {shape: {kind: 'bool'}}
}}},
{name:"candidates",shape:{kind:'struct',denyUnknown:true,fields:{
  "items": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => CitationCandidateSerde.shape}}}
}}},
{name:"accepted",shape:{kind:'unit'},unit:true},
{name:"updateSelection",shape:{kind:'struct',denyUnknown:true,fields:{
  "selected": {shape: {kind: 'json'}},
  "patch": {shape: {kind: 'map', item: {kind: 'json'}}}
}}},
{name:"text",shape:{kind:'struct',denyUnknown:true,fields:{
  "text": {shape: {kind: 'string'}}
}}},
{name:"link",shape:{kind:'struct',denyUnknown:true,fields:{
  "source": {shape: {kind: 'option', item: {kind: 'string'}}, required: true}
}}},
{name:"key",shape:{kind:'struct',denyUnknown:true,fields:{
  "key": {shape: {kind: 'string'}}
}}},
{name:"remove",shape:{kind:'struct',denyUnknown:true,fields:{
  "keys": {shape: {kind: 'array', item: {kind: 'string'}}}
}}},
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "reason": {shape: {kind: 'ref', resolve: () => RejectionSerde.shape}}
}}}
]});


/** Original thiserror Display messages, without platform ownership. */
export function rejectionMessage(value:Rejection):string{
 if(value["kind"]==="invalidManuscript")return "稿件信息无效";
 if(value["kind"]==="bibliography")return bibliographyErrorMessage(value["cause"]);
 if(value["kind"]==="managedBibliography")return "BibTeX 文件由参考文献管理器维护，不能直接编辑："+String(value["cause"])+"";
 if(value["kind"]==="fileConflict")return "文件已在其他位置被修改，请重新载入后再保存";
 if(value["kind"]==="citationSourceNotFound")return "引用来源不存在或已移入回收站";
 if(value["kind"]==="literatureUnavailable")return "文献引用服务不可用";
 throw new Error('invalid Rejection');
}
