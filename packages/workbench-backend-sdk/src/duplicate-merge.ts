/** Migrated from packages/workbench-native-sdk/src/duplicate_merge.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";
import {type NalStatement, NalStatementSerde} from "./nal-state.js";
import {type NalAnnotation, NalAnnotationSerde} from "./nal-annotation.js";

export interface MergeSnapshot {
  readonly "classification": (MergeClassification | null);
  readonly "candidateId": string;
  readonly "attachmentIds": readonly (string)[];
  readonly "identifierIds": readonly (string)[];
  readonly "anchorIds": readonly (string)[];
  readonly "addedProjectIds": readonly (string)[];
  readonly "addedTagIds": readonly (string)[];
  readonly "addedProvenanceFields": readonly (string)[];
  readonly "createdReadingState": boolean;
  readonly "mergedArchivedAt": (string | null);
}

export const MergeSnapshotSerde: Serde<MergeSnapshot> = defineSerde<MergeSnapshot>({kind:'struct',denyUnknown:false,fields:{
  "classification": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => MergeClassificationSerde.shape}}, default: null},
  "candidateId": {shape: {kind: 'string'}},
  "attachmentIds": {shape: {kind: 'array', item: {kind: 'string'}}},
  "identifierIds": {shape: {kind: 'array', item: {kind: 'string'}}},
  "anchorIds": {shape: {kind: 'array', item: {kind: 'string'}}},
  "addedProjectIds": {shape: {kind: 'array', item: {kind: 'string'}}},
  "addedTagIds": {shape: {kind: 'array', item: {kind: 'string'}}},
  "addedProvenanceFields": {shape: {kind: 'array', item: {kind: 'string'}}},
  "createdReadingState": {shape: {kind: 'bool'}},
  "mergedArchivedAt": {shape: {kind: 'option', item: {kind: 'string'}}}
}});

export interface MergeClassification {
  readonly "nal": (MergeNal | null);
  readonly "beforeMemberships": readonly (Membership)[];
  readonly "beforeAssignments": readonly (Assignment)[];
  readonly "afterMemberships": readonly (Membership)[];
  readonly "afterAssignments": readonly (Assignment)[];
}

export const MergeClassificationSerde: Serde<MergeClassification> = defineSerde<MergeClassification>({kind:'struct',denyUnknown:false,fields:{
  "nal": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => MergeNalSerde.shape}}, default: null},
  "beforeMemberships": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => MembershipSerde.shape}}},
  "beforeAssignments": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => AssignmentSerde.shape}}},
  "afterMemberships": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => MembershipSerde.shape}}},
  "afterAssignments": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => AssignmentSerde.shape}}}
}});

export interface MergeNal {
  readonly "before": readonly (NalStatement)[];
  readonly "after": readonly (NalStatement)[];
  readonly "before_annotations": readonly (NalAnnotation)[];
  readonly "after_annotations": readonly (NalAnnotation)[];
}

export const MergeNalSerde: Serde<MergeNal> = defineSerde<MergeNal>({kind:'struct',denyUnknown:false,fields:{
  "before": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => NalStatementSerde.shape}}},
  "after": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => NalStatementSerde.shape}}},
  "before_annotations": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => NalAnnotationSerde.shape}}},
  "after_annotations": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => NalAnnotationSerde.shape}}}
}});

export interface Membership {
  readonly "itemId": string;
  readonly "collectionId": string;
}

export const MembershipSerde: Serde<Membership> = defineSerde<Membership>({kind:'struct',denyUnknown:true,fields:{
  "itemId": {shape: {kind: 'string'}},
  "collectionId": {shape: {kind: 'string'}}
}});

export interface Assignment {
  readonly "itemId": string;
  readonly "relationId": string;
}

export const AssignmentSerde: Serde<Assignment> = defineSerde<Assignment>({kind:'struct',denyUnknown:true,fields:{
  "itemId": {shape: {kind: 'string'}},
  "relationId": {shape: {kind: 'string'}}
}});

export type CollectionAssignment=Assignment;
export const CollectionAssignmentSerde=AssignmentSerde;
export type CollectionMembership=Membership;
export const CollectionMembershipSerde=MembershipSerde;
export type MergeClassificationSnapshot=MergeClassification;
export const MergeClassificationSnapshotSerde=MergeClassificationSerde;
export type MergeNalSnapshot=MergeNal;
export const MergeNalSnapshotSerde=MergeNalSerde;
export type DuplicateMergeSnapshot=MergeSnapshot;
export const DuplicateMergeSnapshotSerde=MergeSnapshotSerde;
