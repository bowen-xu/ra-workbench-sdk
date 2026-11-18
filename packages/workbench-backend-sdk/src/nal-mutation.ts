/** Migrated from packages/workbench-native-sdk/src/nal_mutation.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";
import {type NalStatement, NalStatementSerde} from "./nal-state.js";
import {type NalAnnotation, NalAnnotationSerde} from "./nal-annotation.js";

export const CAPABILITY_ID = "literature.nal-mutation";

export const CAPABILITY_VERSION = 1;

export type NalMutation =
  {readonly "kind": "delete_concept"; readonly "id": string}
  | {readonly "kind": "set_concept_kind"; readonly "conceptId": string; readonly "conceptKind": string}
  | {readonly "kind": "set_transitivity"; readonly "relationConceptId": string; readonly "enabled": boolean}
  | {readonly "kind": "add_statements"; readonly "statements": readonly (NalStatement)[]}
  | {readonly "kind": "delete_statement"; readonly "id": string}
  | {readonly "kind": "link_annotation"; readonly "annotation": NalAnnotation}
  | {readonly "kind": "unlink_annotation"; readonly "id": string};

export const NalMutationSerde: Serde<NalMutation> = defineSerde<NalMutation>({kind:'enum',tag:"kind",variants:[
{name:"delete_concept",shape:{kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}}
}}},
{name:"set_concept_kind",shape:{kind:'struct',denyUnknown:true,fields:{
  "conceptId": {shape: {kind: 'string'}},
  "conceptKind": {shape: {kind: 'string'}}
}}},
{name:"set_transitivity",shape:{kind:'struct',denyUnknown:true,fields:{
  "relationConceptId": {shape: {kind: 'string'}},
  "enabled": {shape: {kind: 'bool'}}
}}},
{name:"add_statements",shape:{kind:'struct',denyUnknown:true,fields:{
  "statements": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => NalStatementSerde.shape}}}
}}},
{name:"delete_statement",shape:{kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}}
}}},
{name:"link_annotation",shape:{kind:'struct',denyUnknown:true,fields:{
  "annotation": {shape: {kind: 'ref', resolve: () => NalAnnotationSerde.shape}}
}}},
{name:"unlink_annotation",shape:{kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}}
}}}
]});

export * from "./nal-mutation/plans.js";
