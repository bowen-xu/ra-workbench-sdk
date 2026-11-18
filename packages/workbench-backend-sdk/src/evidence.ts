/** Migrated from packages/workbench-native-sdk/src/evidence.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";

export const CAPABILITY_ID = "literature.evidence-read";

export interface Claim {
  readonly "id": string;
  readonly "projectId": (string | null);
  readonly "projectTitle": (string | null);
  readonly "statement": string;
  readonly "origin": string;
  readonly "provenanceKind": string;
  readonly "epistemicRole": string;
  readonly "revision": bigint;
  readonly "evidenceCount": bigint;
  readonly "createdAt": string;
  readonly "updatedAt": string;
}

export const ClaimSerde: Serde<Claim> = defineSerde<Claim>({kind:'struct',denyUnknown:false,fields:{
  "id": {shape: {kind: 'string'}},
  "projectId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "projectTitle": {shape: {kind: 'option', item: {kind: 'string'}}},
  "statement": {shape: {kind: 'string'}},
  "origin": {shape: {kind: 'string'}},
  "provenanceKind": {shape: {kind: 'string'}},
  "epistemicRole": {shape: {kind: 'string'}},
  "revision": {shape: {kind: 'i64'}},
  "evidenceCount": {shape: {kind: 'i64'}},
  "createdAt": {shape: {kind: 'string'}},
  "updatedAt": {shape: {kind: 'string'}}
}});

export interface SourceAnchorSummary {
  readonly "anchorId": string;
  readonly "annotationId": (string | null);
  readonly "itemId": string;
  readonly "itemTitle": string;
  readonly "attachmentId": string;
  readonly "attachmentName": string;
  readonly "contentSha256": string;
  readonly "pageIndex": number;
  readonly "pageLabel": (string | null);
  readonly "rects": JsonValue;
  readonly "quoteExact": string;
  readonly "quotePrefix": string;
  readonly "quoteSuffix": string;
  readonly "annotationType": (string | null);
  readonly "annotationBody": string;
  readonly "createdAt": string;
}

export const SourceAnchorSummarySerde: Serde<SourceAnchorSummary> = defineSerde<SourceAnchorSummary>({kind:'struct',denyUnknown:false,fields:{
  "anchorId": {shape: {kind: 'string'}},
  "annotationId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "itemId": {shape: {kind: 'string'}},
  "itemTitle": {shape: {kind: 'string'}},
  "attachmentId": {shape: {kind: 'string'}},
  "attachmentName": {shape: {kind: 'string'}},
  "contentSha256": {shape: {kind: 'string'}},
  "pageIndex": {shape: {kind: 'i32'}},
  "pageLabel": {shape: {kind: 'option', item: {kind: 'string'}}},
  "rects": {shape: {kind: 'json'}},
  "quoteExact": {shape: {kind: 'string'}},
  "quotePrefix": {shape: {kind: 'string'}},
  "quoteSuffix": {shape: {kind: 'string'}},
  "annotationType": {shape: {kind: 'option', item: {kind: 'string'}}},
  "annotationBody": {shape: {kind: 'string'}},
  "createdAt": {shape: {kind: 'string'}}
}});

export interface EvidenceLink {
  readonly "id": string;
  readonly "claimId": string;
  readonly "stance": string;
  readonly "rationale": string;
  readonly "source": SourceAnchorSummary;
  readonly "createdAt": string;
}

export const EvidenceLinkSerde: Serde<EvidenceLink> = defineSerde<EvidenceLink>({kind:'struct',denyUnknown:false,fields:{
  "id": {shape: {kind: 'string'}},
  "claimId": {shape: {kind: 'string'}},
  "stance": {shape: {kind: 'string'}},
  "rationale": {shape: {kind: 'string'}},
  "source": {shape: {kind: 'ref', resolve: () => SourceAnchorSummarySerde.shape}},
  "createdAt": {shape: {kind: 'string'}}
}});
