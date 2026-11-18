/** Migrated from packages/workbench-native-sdk/src/nal_state.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";
import {type NalAnnotation, NalAnnotationSerde} from "./nal-annotation.js";

export type NalTerm =
  {readonly "kind": "concept"; readonly "id": string}
  | {readonly "kind": "paper"; readonly "id": string}
  | {readonly "kind": "product"; readonly "terms": readonly (NalTerm)[]};

export const NalTermSerde: Serde<NalTerm> = defineSerde<NalTerm>({kind:'enum',tag:"kind",variants:[
{name:"concept",shape:{kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}}
}}},
{name:"paper",shape:{kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}}
}}},
{name:"product",shape:{kind:'struct',denyUnknown:true,fields:{
  "terms": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => NalTermSerde.shape}}}
}}}
]});

export interface NalConcept {
  readonly "id": string;
  readonly "label": string;
  readonly "explanation": string;
  readonly "revision": bigint;
  readonly "conceptKind": string;
}

export const NalConceptSerde: Serde<NalConcept> = defineSerde<NalConcept>({kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "label": {shape: {kind: 'string'}},
  "explanation": {shape: {kind: 'string'}},
  "revision": {shape: {kind: 'i64'}},
  "conceptKind": {shape: {kind: 'string'}}
}});

export interface NalStatement {
  readonly "id": string;
  readonly "subject": NalTerm;
  readonly "predicate": NalTerm;
  readonly "origin": string;
}

export const NalStatementSerde: Serde<NalStatement> = defineSerde<NalStatement>({kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "subject": {shape: {kind: 'ref', resolve: () => NalTermSerde.shape}},
  "predicate": {shape: {kind: 'ref', resolve: () => NalTermSerde.shape}},
  "origin": {shape: {kind: 'string'}}
}});

export interface NalState {
  readonly "revision": bigint;
  readonly "concepts": readonly (NalConcept)[];
  readonly "statements": readonly (NalStatement)[];
  readonly "annotations": readonly (NalAnnotation)[];
  readonly "rules": readonly (NalRule)[];
}

export const NalStateSerde: Serde<NalState> = defineSerde<NalState>({kind:'struct',denyUnknown:true,fields:{
  "revision": {shape: {kind: 'i64'}},
  "concepts": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => NalConceptSerde.shape}}},
  "statements": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => NalStatementSerde.shape}}},
  "annotations": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => NalAnnotationSerde.shape}}},
  "rules": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => NalRuleSerde.shape}}}
}});

export interface NalRule {
  readonly "id": string;
  readonly "kind": string;
  readonly "relationConceptId": string;
}

export const NalRuleSerde: Serde<NalRule> = defineSerde<NalRule>({kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "kind": {shape: {kind: 'string'}},
  "relationConceptId": {shape: {kind: 'string'}}
}});
