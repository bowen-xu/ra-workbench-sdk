/** Migrated from packages/workbench-native-sdk/src/nal_annotation_prepare.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";
import {type BootstrapInputV1, BootstrapInputV1Serde} from "./nal-bootstrap.js";
import {type NalAnnotationRequest, NalAnnotationRequestSerde} from "./nal-annotation.js";
import {type BootstrapPreparationV1, BootstrapPreparationV1Serde} from "./nal-bootstrap/plans.js";
import {type NalAnnotation, NalAnnotationSerde} from "./nal-annotation.js";

export const CAPABILITY_ID = "literature.nal-annotation";

export const CAPABILITY_VERSION = 1;

export type NalAnnotationValidation =
  {readonly "kind": "valid"; }
  | {readonly "kind": "invalidRequest"; };

export const NalAnnotationValidationSerde: Serde<NalAnnotationValidation> = defineSerde<NalAnnotationValidation>({kind:'enum',tag:"kind",variants:[
{name:"valid",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"invalidRequest",shape:{kind:'struct',denyUnknown:true,fields:{

}}}
]});

export interface NalAnnotationIdentities {
  readonly "pageId": string;
  readonly "annotationId": string;
}

export const NalAnnotationIdentitiesSerde: Serde<NalAnnotationIdentities> = defineSerde<NalAnnotationIdentities>({kind:'struct',denyUnknown:true,fields:{
  "pageId": {shape: {kind: 'string'}},
  "annotationId": {shape: {kind: 'string'}}
}});

export interface NalAnnotationPrepareInput {
  readonly "bootstrap": BootstrapInputV1;
  readonly "request": NalAnnotationRequest;
  readonly "identities": NalAnnotationIdentities;
}

export const NalAnnotationPrepareInputSerde: Serde<NalAnnotationPrepareInput> = defineSerde<NalAnnotationPrepareInput>({kind:'struct',denyUnknown:true,fields:{
  "bootstrap": {shape: {kind: 'ref', resolve: () => BootstrapInputV1Serde.shape}},
  "request": {shape: {kind: 'ref', resolve: () => NalAnnotationRequestSerde.shape}},
  "identities": {shape: {kind: 'ref', resolve: () => NalAnnotationIdentitiesSerde.shape}}
}});

export interface NalAnnotationPreparation {
  readonly "bootstrap": BootstrapPreparationV1;
  readonly "decision": NalAnnotationDecision;
}

export const NalAnnotationPreparationSerde: Serde<NalAnnotationPreparation> = defineSerde<NalAnnotationPreparation>({kind:'struct',denyUnknown:true,fields:{
  "bootstrap": {shape: {kind: 'ref', resolve: () => BootstrapPreparationV1Serde.shape}},
  "decision": {shape: {kind: 'ref', resolve: () => NalAnnotationDecisionSerde.shape}}
}});

export type NalAnnotationDecision =
  {readonly "kind": "deferredAfterBootstrap"; }
  | {readonly "kind": "existing"; readonly "annotation": NalAnnotation}
  | {readonly "kind": "targetMissing"; }
  | {readonly "kind": "create"; readonly "annotation": NalAnnotation; readonly "rawTitle": string; readonly "link": NalAnnotationLinkPreparation};

export const NalAnnotationDecisionSerde: Serde<NalAnnotationDecision> = defineSerde<NalAnnotationDecision>({kind:'enum',tag:"kind",variants:[
{name:"deferredAfterBootstrap",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"existing",shape:{kind:'struct',denyUnknown:true,fields:{
  "annotation": {shape: {kind: 'ref', resolve: () => NalAnnotationSerde.shape}}
}}},
{name:"targetMissing",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"create",shape:{kind:'struct',denyUnknown:true,fields:{
  "annotation": {shape: {kind: 'ref', resolve: () => NalAnnotationSerde.shape}},
  "rawTitle": {shape: {kind: 'string'}},
  "link": {shape: {kind: 'ref', resolve: () => NalAnnotationLinkPreparationSerde.shape}}
}}}
]});

export type NalAnnotationBeforeLoadRejection =
  "invalidAnnotationId";

export const NalAnnotationBeforeLoadRejectionSerde: Serde<NalAnnotationBeforeLoadRejection> = defineSerde<NalAnnotationBeforeLoadRejection>({kind:'enum',variants:[
{name:"invalidAnnotationId",shape:{kind:'unit'},unit:true}
]});

export type NalAnnotationAfterLoadRejection =
  "identityConflict"
  | "targetConflict";

export const NalAnnotationAfterLoadRejectionSerde: Serde<NalAnnotationAfterLoadRejection> = defineSerde<NalAnnotationAfterLoadRejection>({kind:'enum',variants:[
{name:"identityConflict",shape:{kind:'unit'},unit:true},
{name:"targetConflict",shape:{kind:'unit'},unit:true}
]});

export type NalAnnotationLinkPreparation =
  {readonly "kind": "rejectedBeforeLoad"; readonly "reason": NalAnnotationBeforeLoadRejection}
  | {readonly "kind": "afterLoadRejected"; readonly "annotations": readonly (NalAnnotation)[]; readonly "reason": NalAnnotationAfterLoadRejection}
  | {readonly "kind": "readActive"; readonly "annotations": readonly (NalAnnotation)[]; readonly "target": NalAnnotationLinkTarget};

export const NalAnnotationLinkPreparationSerde: Serde<NalAnnotationLinkPreparation> = defineSerde<NalAnnotationLinkPreparation>({kind:'enum',tag:"kind",variants:[
{name:"rejectedBeforeLoad",shape:{kind:'struct',denyUnknown:true,fields:{
  "reason": {shape: {kind: 'ref', resolve: () => NalAnnotationBeforeLoadRejectionSerde.shape}}
}}},
{name:"afterLoadRejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "annotations": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => NalAnnotationSerde.shape}}},
  "reason": {shape: {kind: 'ref', resolve: () => NalAnnotationAfterLoadRejectionSerde.shape}}
}}},
{name:"readActive",shape:{kind:'struct',denyUnknown:true,fields:{
  "annotations": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => NalAnnotationSerde.shape}}},
  "target": {shape: {kind: 'ref', resolve: () => NalAnnotationLinkTargetSerde.shape}}
}}}
]});

export type NalAnnotationLinkTarget =
  {readonly "kind": "concept"; readonly "id": string}
  | {readonly "kind": "statement"; readonly "id": string}
  | {readonly "kind": "invalidTargetKind"; };

export const NalAnnotationLinkTargetSerde: Serde<NalAnnotationLinkTarget> = defineSerde<NalAnnotationLinkTarget>({kind:'enum',tag:"kind",variants:[
{name:"concept",shape:{kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}}
}}},
{name:"statement",shape:{kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}}
}}},
{name:"invalidTargetKind",shape:{kind:'struct',denyUnknown:true,fields:{

}}}
]});
