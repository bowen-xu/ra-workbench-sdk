/** Migrated from packages/workbench-native-sdk/src/paper_confirmation.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";
import {type AiOverviewFieldConfirmationDraft, AiOverviewFieldConfirmationDraftSerde} from "./paper-confirmation/contracts.js";
import {type AiOverviewConfirmationUndoDraft, AiOverviewConfirmationUndoDraftSerde} from "./paper-confirmation/contracts.js";
import {type AiPaperReviewConfirmationDraft, AiPaperReviewConfirmationDraftSerde} from "./paper-confirmation/contracts.js";
import {type AiPaperReviewConfirmationUndoDraft, AiPaperReviewConfirmationUndoDraftSerde} from "./paper-confirmation/contracts.js";

export type PaperConfirmationRequestV1 =
  {readonly "kind": "confirmOverview"; readonly "draft": AiOverviewFieldConfirmationDraft}
  | {readonly "kind": "undoOverview"; readonly "draft": AiOverviewConfirmationUndoDraft}
  | {readonly "kind": "confirmPaper"; readonly "draft": AiPaperReviewConfirmationDraft}
  | {readonly "kind": "undoPaper"; readonly "draft": AiPaperReviewConfirmationUndoDraft};

export const PaperConfirmationRequestV1Serde: Serde<PaperConfirmationRequestV1> = defineSerde<PaperConfirmationRequestV1>({kind:'enum',tag:"kind",variants:[
{name:"confirmOverview",shape:{kind:'struct',denyUnknown:true,fields:{
  "draft": {shape: {kind: 'ref', resolve: () => AiOverviewFieldConfirmationDraftSerde.shape}}
}}},
{name:"undoOverview",shape:{kind:'struct',denyUnknown:true,fields:{
  "draft": {shape: {kind: 'ref', resolve: () => AiOverviewConfirmationUndoDraftSerde.shape}}
}}},
{name:"confirmPaper",shape:{kind:'struct',denyUnknown:true,fields:{
  "draft": {shape: {kind: 'ref', resolve: () => AiPaperReviewConfirmationDraftSerde.shape}}
}}},
{name:"undoPaper",shape:{kind:'struct',denyUnknown:true,fields:{
  "draft": {shape: {kind: 'ref', resolve: () => AiPaperReviewConfirmationUndoDraftSerde.shape}}
}}}
]});

export * as contracts from "./paper-confirmation/contracts.js";
export * as field from "./paper-confirmation/field.js";
export * as overview from "./paper-confirmation/overview.js";
export * as unit from "./paper-confirmation/unit.js";
export * as wire from "./paper-confirmation/wire.js";
