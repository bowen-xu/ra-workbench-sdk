import {type CollectionAssignment, CollectionAssignmentSerde, type CollectionMembership, CollectionMembershipSerde} from './duplicate-merge.js';
/** Migrated from packages/workbench-native-sdk/src/duplicate_undo.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";

export const CAPABILITY_ID = "literature.duplicate-undo";

export const CAPABILITY_VERSION = 1;

export interface UndoMergePrepareInputV1 {
  readonly "snapshotJson": string;
}

export const UndoMergePrepareInputV1Serde: Serde<UndoMergePrepareInputV1> = defineSerde<UndoMergePrepareInputV1>({kind:'struct',denyUnknown:true,fields:{
  "snapshotJson": {shape: {kind: 'string'}}
}});

export interface PreparedDuplicateUndoV1 {
  readonly "snapshotSha256": string;
  readonly "classification": (PreparedClassificationUndoV1 | null);
}

export const PreparedDuplicateUndoV1Serde: Serde<PreparedDuplicateUndoV1> = defineSerde<PreparedDuplicateUndoV1>({kind:'struct',denyUnknown:true,fields:{
  "snapshotSha256": {shape: {kind: 'string'}},
  "classification": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => PreparedClassificationUndoV1Serde.shape}}}
}});

export interface PreparedClassificationUndoV1 {
  readonly "expectedMembershipsJson": string;
  readonly "expectedAssignmentsJson": string;
  readonly "deleteAssignments": readonly (CollectionAssignment)[];
  readonly "deleteMemberships": readonly (CollectionMembership)[];
  readonly "nal": (PreparedNalUndoV1 | null);
}

export const PreparedClassificationUndoV1Serde: Serde<PreparedClassificationUndoV1> = defineSerde<PreparedClassificationUndoV1>({kind:'struct',denyUnknown:true,fields:{
  "expectedMembershipsJson": {shape: {kind: 'string'}},
  "expectedAssignmentsJson": {shape: {kind: 'string'}},
  "deleteAssignments": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => CollectionAssignmentSerde.shape}}},
  "deleteMemberships": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => CollectionMembershipSerde.shape}}},
  "nal": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => PreparedNalUndoV1Serde.shape}}}
}});

export interface PreparedNalUndoV1 {
  readonly "expectedStatementsJson": string;
  readonly "expectedAnnotationsJson": string;
  readonly "deleteStatementIds": readonly (string)[];
  readonly "deleteAnnotationIds": readonly (string)[];
}

export const PreparedNalUndoV1Serde: Serde<PreparedNalUndoV1> = defineSerde<PreparedNalUndoV1>({kind:'struct',denyUnknown:true,fields:{
  "expectedStatementsJson": {shape: {kind: 'string'}},
  "expectedAnnotationsJson": {shape: {kind: 'string'}},
  "deleteStatementIds": {shape: {kind: 'array', item: {kind: 'string'}}},
  "deleteAnnotationIds": {shape: {kind: 'array', item: {kind: 'string'}}}
}});
