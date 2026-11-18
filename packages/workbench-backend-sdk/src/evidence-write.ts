/** Migrated from packages/workbench-native-sdk/src/evidence_write.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";

export const CAPABILITY_ID = "literature.evidence-write";

export interface ClaimDraft {
  readonly "id": (string | null);
  readonly "projectId": (string | null);
  readonly "statement": string;
  readonly "epistemicRole": string;
  readonly "expectedRevision": (bigint | null);
  readonly "changeReason": (string | null);
}

export const ClaimDraftSerde: Serde<ClaimDraft> = defineSerde<ClaimDraft>({kind:'struct',denyUnknown:false,fields:{
  "id": {shape: {kind: 'option', item: {kind: 'string'}}},
  "projectId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "statement": {shape: {kind: 'string'}},
  "epistemicRole": {shape: {kind: 'string'}, default: 'assertion'},
  "expectedRevision": {shape: {kind: 'option', item: {kind: 'i64'}}},
  "changeReason": {shape: {kind: 'option', item: {kind: 'string'}}}
}});

export interface EvidenceLinkDraft {
  readonly "claimId": string;
  readonly "anchorId": string;
  readonly "stance": string;
  readonly "rationale": string;
}

export const EvidenceLinkDraftSerde: Serde<EvidenceLinkDraft> = defineSerde<EvidenceLinkDraft>({kind:'struct',denyUnknown:false,fields:{
  "claimId": {shape: {kind: 'string'}},
  "anchorId": {shape: {kind: 'string'}},
  "stance": {shape: {kind: 'string'}},
  "rationale": {shape: {kind: 'string'}, default: ''}
}});

export interface NewEvidenceDraft {
  readonly "anchorId": string;
  readonly "stance": string;
  readonly "rationale": string;
}

export const NewEvidenceDraftSerde: Serde<NewEvidenceDraft> = defineSerde<NewEvidenceDraft>({kind:'struct',denyUnknown:false,fields:{
  "anchorId": {shape: {kind: 'string'}},
  "stance": {shape: {kind: 'string'}},
  "rationale": {shape: {kind: 'string'}, default: ''}
}});

export type EvidenceWriteInputV1 =
  {readonly "kind": "claim"; readonly "statement": string; readonly "epistemicRole": string}
  | {readonly "kind": "stance"; readonly "stance": string};

export const EvidenceWriteInputV1Serde: Serde<EvidenceWriteInputV1> = defineSerde<EvidenceWriteInputV1>({kind:'enum',tag:"kind",variants:[
{name:"claim",shape:{kind:'struct',denyUnknown:true,fields:{
  "statement": {shape: {kind: 'string'}},
  "epistemicRole": {shape: {kind: 'string'}}
}}},
{name:"stance",shape:{kind:'struct',denyUnknown:true,fields:{
  "stance": {shape: {kind: 'string'}}
}}}
]});

export interface EvidenceWriteDecisionV1 {
  readonly "rejection": (EvidenceWriteRejectionV1 | null);
}

export const EvidenceWriteDecisionV1Serde: Serde<EvidenceWriteDecisionV1> = defineSerde<EvidenceWriteDecisionV1>({kind:'struct',denyUnknown:true,fields:{
  "rejection": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => EvidenceWriteRejectionV1Serde.shape}}}
}});

export type EvidenceWriteRejectionV1 =
  {readonly "kind": "emptyStatement"}
  | {readonly "kind": "invalidEpistemicRole"; readonly "value": string}
  | {readonly "kind": "invalidStance"; readonly "value": string};

export const EvidenceWriteRejectionV1Serde: Serde<EvidenceWriteRejectionV1> = defineSerde<EvidenceWriteRejectionV1>({kind:'enum',tag:"kind",content:"value",variants:[
{name:"emptyStatement",shape:{kind:'unit'},unit:true},
{name:"invalidEpistemicRole",shape:{kind: 'string'}},
{name:"invalidStance",shape:{kind: 'string'}}
]});


export function assertionRole():string{return 'assertion';}
export function evidenceWriteRejectionMessage(value:EvidenceWriteRejectionV1):string{
 if(value.kind==='emptyStatement')return '观点内容不能为空';
 return (value.kind==='invalidEpistemicRole'?'不支持的认识角色：':'不支持的证据关系：')+value.value;
}
export function evidenceWriteMatchesDecision(input:EvidenceWriteInputV1,decision:EvidenceWriteDecisionV1):boolean{
 const reason=decision.rejection;if(reason===null)return true;
 if(input.kind==='claim')return reason.kind==='emptyStatement'||(reason.kind==='invalidEpistemicRole'&&input.epistemicRole===reason.value);
 return reason.kind==='invalidStance'&&input.stance===reason.value;
}

export type {Claim} from "./evidence.js";
export {ClaimSerde} from "./evidence.js";
export type {SourceAnchorSummary} from "./evidence.js";
export {SourceAnchorSummarySerde} from "./evidence.js";
export type {EvidenceLink} from "./evidence.js";
export {EvidenceLinkSerde} from "./evidence.js";
