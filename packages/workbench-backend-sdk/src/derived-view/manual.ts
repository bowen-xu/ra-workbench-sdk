/** Migrated from packages/workbench-native-sdk/src/derived_view/manual.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "../json-wire.js";
import type {SerdeResult, Serde, Shape} from "../serde.js";
import {defineSerde} from "../serde.js";
import {type DerivedValidationInputV1, DerivedValidationInputV1Serde} from "../derived-view.js";

export const CAPABILITY_ID = "literature.derived-views";

export type DerivedViewInputV1 =
  {readonly "kind": "validate"; readonly "input": DerivedValidationInputV1}
  | {readonly "kind": "provenance"; readonly "current": string; readonly "review": string};

export const DerivedViewInputV1Serde: Serde<DerivedViewInputV1> = defineSerde<DerivedViewInputV1>({kind:'enum',tag:"kind",variants:[
{name:"validate",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => DerivedValidationInputV1Serde.shape}}
}}},
{name:"provenance",shape:{kind:'struct',denyUnknown:true,fields:{
  "current": {shape: {kind: 'string'}},
  "review": {shape: {kind: 'string'}}
}}}
]});

export type DerivedViewDecisionV1 =
  {readonly "kind": "validated"; readonly "rejection": (DerivedRejectionV1 | null)}
  | {readonly "kind": "provenance"; readonly "value": string};

export const DerivedViewDecisionV1Serde: Serde<DerivedViewDecisionV1> = defineSerde<DerivedViewDecisionV1>({kind:'enum',tag:"kind",variants:[
{name:"validated",shape:{kind:'struct',denyUnknown:true,fields:{
  "rejection": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => DerivedRejectionV1Serde.shape}}}
}}},
{name:"provenance",shape:{kind:'struct',denyUnknown:true,fields:{
  "value": {shape: {kind: 'string'}}
}}}
]});

export type DerivedRejectionV1 =
  "header"
  | "input"
  | "coverage"
  | "item"
  | "provenance";

export const DerivedRejectionV1Serde: Serde<DerivedRejectionV1> = defineSerde<DerivedRejectionV1>({kind:'enum',variants:[
{name:"header",shape:{kind:'unit'},unit:true},
{name:"input",shape:{kind:'unit'},unit:true},
{name:"coverage",shape:{kind:'unit'},unit:true},
{name:"item",shape:{kind:'unit'},unit:true},
{name:"provenance",shape:{kind:'unit'},unit:true}
]});

/** Original DerivedRejectionV1::message literal mapping. */
export function derivedRejectionV1Message(value: DerivedRejectionV1): string {
  if (value === "header") return "派生研究视图参数无效";
  if (value === "input") return "派生视图输入无效";
  if (value === "coverage") return "派生视图输入必须是有来源的已填充单元";
  if (value === "item") return "派生视图条目必须由所选输入证据支持";
  if (value === "provenance") return "AI 派生视图审查来源无效";
  throw new Error('invalid DerivedRejectionV1');
}


export function derivedRejectionForInput(value:DerivedValidationInputV1):DerivedRejectionV1{return value.kind;}
export function derivedViewMatchesDecision(input:DerivedViewInputV1,decision:DerivedViewDecisionV1):boolean{
 if(input.kind==='validate'&&decision.kind==='validated')return decision.rejection===null||decision.rejection===derivedRejectionForInput(input.input);
 if(input.kind==='provenance'&&decision.kind==='provenance')return decision.value===input.current||(input.current==='ai_suggestion'&&input.review==='accepted'&&decision.value==='ai_accepted_after_edit');return false;
}
