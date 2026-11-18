/** Migrated from packages/workbench-native-sdk/src/review_selection.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";

export const CAPABILITY_ID = "literature.unreviewed-selection";

export const CAPABILITY_VERSION = 1;

export interface UnreviewedSelectionInputV1 {
  readonly "resourceId": string;
  readonly "resourceRevision": bigint;
  readonly "pendingFieldIds": readonly (string)[];
  readonly "protectedFieldIds": readonly (string)[];
  readonly "reviewedFieldIds": readonly (string)[];
}

export const UnreviewedSelectionInputV1Serde: Serde<UnreviewedSelectionInputV1> = defineSerde<UnreviewedSelectionInputV1>({kind:'struct',denyUnknown:true,fields:{
  "resourceId": {shape: {kind: 'string'}},
  "resourceRevision": {shape: {kind: 'i64'}},
  "pendingFieldIds": {shape: {kind: 'array', item: {kind: 'string'}}},
  "protectedFieldIds": {shape: {kind: 'array', item: {kind: 'string'}}},
  "reviewedFieldIds": {shape: {kind: 'array', item: {kind: 'string'}}}
}});

export interface UnreviewedSelectionV1 {
  readonly "input": UnreviewedSelectionInputV1;
  readonly "selectedFieldIds": readonly (string)[];
}

export const UnreviewedSelectionV1Serde: Serde<UnreviewedSelectionV1> = defineSerde<UnreviewedSelectionV1>({kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => UnreviewedSelectionInputV1Serde.shape}},
  "selectedFieldIds": {shape: {kind: 'array', item: {kind: 'string'}}}
}});
