/** Migrated from packages/workbench-native-sdk/src/nal_annotation.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";

export interface NalAnnotation {
  readonly "id": string;
  readonly "targetKind": string;
  readonly "targetId": string;
  readonly "notePageId": string;
}

export const NalAnnotationSerde: Serde<NalAnnotation> = defineSerde<NalAnnotation>({kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "targetKind": {shape: {kind: 'string'}},
  "targetId": {shape: {kind: 'string'}},
  "notePageId": {shape: {kind: 'string'}}
}});

export interface NalAnnotationRequest {
  readonly "targetKind": string;
  readonly "targetId": string;
  readonly "title": string;
}

export const NalAnnotationRequestSerde: Serde<NalAnnotationRequest> = defineSerde<NalAnnotationRequest>({kind:'struct',denyUnknown:true,fields:{
  "targetKind": {shape: {kind: 'string'}},
  "targetId": {shape: {kind: 'string'}},
  "title": {shape: {kind: 'string'}}
}});

export interface NalAnnotationSnapshot {
  readonly "annotations": readonly (NalAnnotation)[];
  readonly "targetExists": boolean;
}

export const NalAnnotationSnapshotSerde: Serde<NalAnnotationSnapshot> = defineSerde<NalAnnotationSnapshot>({kind:'struct',denyUnknown:true,fields:{
  "annotations": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => NalAnnotationSerde.shape}}},
  "targetExists": {shape: {kind: 'bool'}}
}});

export type NalAnnotationPlan =
  {readonly "kind": "existing"; readonly "annotation": NalAnnotation}
  | {readonly "kind": "create"; readonly "targetKind": string; readonly "targetId": string; readonly "title": string};

export const NalAnnotationPlanSerde: Serde<NalAnnotationPlan> = defineSerde<NalAnnotationPlan>({kind:'enum',tag:"kind",variants:[
{name:"existing",shape:{kind:'struct',denyUnknown:true,fields:{
  "annotation": {shape: {kind: 'ref', resolve: () => NalAnnotationSerde.shape}}
}}},
{name:"create",shape:{kind:'struct',denyUnknown:true,fields:{
  "targetKind": {shape: {kind: 'string'}},
  "targetId": {shape: {kind: 'string'}},
  "title": {shape: {kind: 'string'}}
}}}
]});
