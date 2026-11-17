/** Migrated from packages/workbench-native-sdk/src/candidate_contracts/payloads.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "../json-wire.js";
import type {SerdeResult, Serde, Shape} from "../serde.js";
import {defineSerde} from "../serde.js";
import {AiReadingProfileRef, AiReadingProfileRefSerde} from "./template.js";
import {PaperTemplateSnapshot, PaperTemplateSnapshotSerde} from "./template.js";

export type CandidatePayload =
  {readonly PaperPortrait: PaperPortraitPayload}
  | {readonly Selection: SelectionExplanationPayload}
  | {readonly PaperOverview: PaperOverviewPayload}
  | {readonly PaperConceptMap: PaperConceptMapPayload}
  | {readonly ConceptSuggestion: ConceptSuggestionPayload}
  | {readonly DefinitionSuggestion: DefinitionSuggestionPayload}
  | {readonly RelationSuggestion: RelationSuggestionPayload}
  | {readonly AttentionSuggestion: AttentionSuggestionPayload}
  | {readonly ReferenceRecord: ReferenceRecordCandidatePayload}
  | {readonly DerivedResearchView: DerivedResearchViewCandidatePayload};

export const CandidatePayloadSerde = defineSerde<CandidatePayload>({kind:'enum',untagged:true,retainVariant:true,variants:[
{name:"PaperPortrait",shape:{kind: 'ref', resolve: () => PaperPortraitPayloadSerde.shape}},
{name:"Selection",shape:{kind: 'ref', resolve: () => SelectionExplanationPayloadSerde.shape}},
{name:"PaperOverview",shape:{kind: 'ref', resolve: () => PaperOverviewPayloadSerde.shape}},
{name:"PaperConceptMap",shape:{kind: 'ref', resolve: () => PaperConceptMapPayloadSerde.shape}},
{name:"ConceptSuggestion",shape:{kind: 'ref', resolve: () => ConceptSuggestionPayloadSerde.shape}},
{name:"DefinitionSuggestion",shape:{kind: 'ref', resolve: () => DefinitionSuggestionPayloadSerde.shape}},
{name:"RelationSuggestion",shape:{kind: 'ref', resolve: () => RelationSuggestionPayloadSerde.shape}},
{name:"AttentionSuggestion",shape:{kind: 'ref', resolve: () => AttentionSuggestionPayloadSerde.shape}},
{name:"ReferenceRecord",shape:{kind: 'ref', resolve: () => ReferenceRecordCandidatePayloadSerde.shape}},
{name:"DerivedResearchView",shape:{kind: 'ref', resolve: () => DerivedResearchViewCandidatePayloadSerde.shape}}
]});

export interface CitationReference {
  readonly "statementId": string;
  readonly "evidenceItemIds": readonly string[];
}

export const CitationReferenceSerde = defineSerde<CitationReference>({kind:'struct',denyUnknown:false,fields:{
  "statement_id": {shape: {kind: 'string'}},
  "evidence_item_ids": {shape: {kind: 'array', item: {kind: 'string'}}}
}});

export interface SelectionExplanationPayload {
  readonly "kind": string;
  readonly "schemaVersion": bigint;
  readonly "statements": readonly (AtomicStatement)[];
  readonly "uncertainties": readonly (string)[];
}

export const SelectionExplanationPayloadSerde = defineSerde<SelectionExplanationPayload>({kind:'struct',denyUnknown:true,fields:{
  "kind": {shape: {kind: 'string'}},
  "schemaVersion": {shape: {kind: 'i64'}},
  "statements": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => AtomicStatementSerde.shape}}},
  "uncertainties": {shape: {kind: 'array', item: {kind: 'string'}}}
}});

export interface PaperOverviewPayload {
  readonly "kind": string;
  readonly "schemaVersion": bigint;
  readonly "profileId": string;
  readonly "profileRefs": (readonly (AiReadingProfileRef)[] | null);
  readonly "paperTemplate": (PaperTemplateSnapshot | null);
  readonly "fields": readonly (PaperOverviewField)[];
}

export const PaperOverviewPayloadSerde = defineSerde<PaperOverviewPayload>({kind:'struct',denyUnknown:true,fields:{
  "kind": {shape: {kind: 'string'}},
  "schemaVersion": {shape: {kind: 'i64'}},
  "profileId": {shape: {kind: 'string'}},
  "profileRefs": {shape: {kind: 'option', item: {kind: 'array', item: {kind: 'ref', resolve: () => AiReadingProfileRefSerde.shape}}}, skipNone: true},
  "paperTemplate": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => PaperTemplateSnapshotSerde.shape}}, skipNone: true},
  "fields": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => PaperOverviewFieldSerde.shape}}}
}});

export interface PaperOverviewField {
  readonly "field": string;
  readonly "status": string;
  readonly "statements": readonly (AtomicStatement)[];
}

export const PaperOverviewFieldSerde = defineSerde<PaperOverviewField>({kind:'struct',denyUnknown:true,fields:{
  "field": {shape: {kind: 'string'}},
  "status": {shape: {kind: 'string'}},
  "statements": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => AtomicStatementSerde.shape}}}
}});

export interface AtomicStatement {
  readonly "id": string;
  readonly "text": string;
  readonly "epistemicRole": string;
  readonly "evidenceItemIds": readonly (string)[];
  readonly "evidenceQuotes": (readonly (PortraitEvidence)[] | null);
}

export const AtomicStatementSerde = defineSerde<AtomicStatement>({kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "text": {shape: {kind: 'string'}},
  "epistemicRole": {shape: {kind: 'string'}},
  "evidenceItemIds": {shape: {kind: 'array', item: {kind: 'string'}}},
  "evidenceQuotes": {shape: {kind: 'option', item: {kind: 'array', item: {kind: 'ref', resolve: () => PortraitEvidenceSerde.shape}}}, skipNone: true}
}});

export interface PaperPortraitPayload {
  readonly "kind": string;
  readonly "schemaVersion": bigint;
  readonly "coverage": string;
  readonly "claims": readonly (PortraitClaim)[];
  readonly "template": readonly (TemplateField)[];
  readonly "customDimensions": readonly (CustomDimension)[];
}

export const PaperPortraitPayloadSerde = defineSerde<PaperPortraitPayload>({kind:'struct',denyUnknown:true,fields:{
  "kind": {shape: {kind: 'string'}},
  "schemaVersion": {shape: {kind: 'i64'}},
  "coverage": {shape: {kind: 'string'}},
  "claims": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => PortraitClaimSerde.shape}}},
  "template": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => TemplateFieldSerde.shape}}},
  "customDimensions": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => CustomDimensionSerde.shape}}, skipNone: true, default: []}
}});

export interface CustomDimension {
  readonly "id": string;
  readonly "title": string;
  readonly "description": string;
}

export const CustomDimensionSerde = defineSerde<CustomDimension>({kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "title": {shape: {kind: 'string'}},
  "description": {shape: {kind: 'string'}}
}});

export interface PortraitClaim {
  readonly "id": string;
  readonly "dimension": string;
  readonly "label": string;
  readonly "description": string;
  readonly "certainty": string;
  readonly "evidence": readonly (PortraitEvidence)[];
}

export const PortraitClaimSerde = defineSerde<PortraitClaim>({kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "dimension": {shape: {kind: 'string'}},
  "label": {shape: {kind: 'string'}},
  "description": {shape: {kind: 'string'}},
  "certainty": {shape: {kind: 'string'}},
  "evidence": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => PortraitEvidenceSerde.shape}}}
}});

export interface PortraitEvidence {
  readonly "evidenceItemId": string;
  readonly "quote": string;
}

export const PortraitEvidenceSerde = defineSerde<PortraitEvidence>({kind:'struct',denyUnknown:true,fields:{
  "evidenceItemId": {shape: {kind: 'string'}},
  "quote": {shape: {kind: 'string'}}
}});

export interface TemplateField {
  readonly "id": string;
  readonly "title": string;
  readonly "question": string;
  readonly "claimIds": readonly (string)[];
  readonly "color": (string | null);
}

export const TemplateFieldSerde = defineSerde<TemplateField>({kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "title": {shape: {kind: 'string'}},
  "question": {shape: {kind: 'string'}},
  "claimIds": {shape: {kind: 'array', item: {kind: 'string'}}},
  "color": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true, default: null}
}});

export interface PaperConceptMapPayload {
  readonly "kind": string;
  readonly "schemaVersion": bigint;
  readonly "concepts": readonly (PaperConceptPayload)[];
  readonly "relations": readonly (PaperConceptRelationPayload)[];
  readonly "omissions": readonly (PaperConceptOmissionPayload)[];
}

export const PaperConceptMapPayloadSerde = defineSerde<PaperConceptMapPayload>({kind:'struct',denyUnknown:true,fields:{
  "kind": {shape: {kind: 'string'}},
  "schemaVersion": {shape: {kind: 'i64'}},
  "concepts": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => PaperConceptPayloadSerde.shape}}},
  "relations": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => PaperConceptRelationPayloadSerde.shape}}},
  "omissions": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => PaperConceptOmissionPayloadSerde.shape}}}
}});

export interface PaperConceptPayload {
  readonly "id": string;
  readonly "preferredTerm": string;
  readonly "surfaceForms": readonly (PaperConceptSurfaceFormPayload)[];
  readonly "paperFunction": string;
  readonly "noveltyStatus": string;
  readonly "explanationStatus": string;
  readonly "explanation": string;
  readonly "disambiguation": string;
  readonly "roleRationale": string;
  readonly "noveltyRationale": string;
  readonly "definitionClaims": readonly (PaperDefinitionPayload)[];
  readonly "evidenceItemIds": readonly (string)[];
  readonly "referenceMentions": readonly (PaperReferenceMentionPayload)[];
}

export const PaperConceptPayloadSerde = defineSerde<PaperConceptPayload>({kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "preferredTerm": {shape: {kind: 'string'}},
  "surfaceForms": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => PaperConceptSurfaceFormPayloadSerde.shape}}},
  "paperFunction": {shape: {kind: 'string'}},
  "noveltyStatus": {shape: {kind: 'string'}},
  "explanationStatus": {shape: {kind: 'string'}},
  "explanation": {shape: {kind: 'string'}},
  "disambiguation": {shape: {kind: 'string'}},
  "roleRationale": {shape: {kind: 'string'}},
  "noveltyRationale": {shape: {kind: 'string'}},
  "definitionClaims": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => PaperDefinitionPayloadSerde.shape}}},
  "evidenceItemIds": {shape: {kind: 'array', item: {kind: 'string'}}},
  "referenceMentions": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => PaperReferenceMentionPayloadSerde.shape}}}
}});

export interface PaperConceptSurfaceFormPayload {
  readonly "text": string;
  readonly "language": (string | null);
  readonly "relationKind": string;
  readonly "evidenceItemIds": readonly (string)[];
}

export const PaperConceptSurfaceFormPayloadSerde = defineSerde<PaperConceptSurfaceFormPayload>({kind:'struct',denyUnknown:true,fields:{
  "text": {shape: {kind: 'string'}},
  "language": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true},
  "relationKind": {shape: {kind: 'string'}},
  "evidenceItemIds": {shape: {kind: 'array', item: {kind: 'string'}}}
}});

export interface PaperDefinitionPayload {
  readonly "id": string;
  readonly "statement": string;
  readonly "scopeNote": string;
  readonly "evidenceItemIds": readonly (string)[];
}

export const PaperDefinitionPayloadSerde = defineSerde<PaperDefinitionPayload>({kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "statement": {shape: {kind: 'string'}},
  "scopeNote": {shape: {kind: 'string'}},
  "evidenceItemIds": {shape: {kind: 'array', item: {kind: 'string'}}}
}});

export interface PaperReferenceMentionPayload {
  readonly "citationText": string;
  readonly "citedKey": (string | null);
  readonly "evidenceItemIds": readonly (string)[];
}

export const PaperReferenceMentionPayloadSerde = defineSerde<PaperReferenceMentionPayload>({kind:'struct',denyUnknown:true,fields:{
  "citationText": {shape: {kind: 'string'}},
  "citedKey": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true},
  "evidenceItemIds": {shape: {kind: 'array', item: {kind: 'string'}}}
}});

export interface PaperConceptRelationPayload {
  readonly "id": string;
  readonly "subjectConceptCandidateId": string;
  readonly "predicateKind": string;
  readonly "objectConceptCandidateId": string;
  readonly "scopeNote": string;
  readonly "evidenceItemIds": readonly (string)[];
}

export const PaperConceptRelationPayloadSerde = defineSerde<PaperConceptRelationPayload>({kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "subjectConceptCandidateId": {shape: {kind: 'string'}},
  "predicateKind": {shape: {kind: 'string'}},
  "objectConceptCandidateId": {shape: {kind: 'string'}},
  "scopeNote": {shape: {kind: 'string'}},
  "evidenceItemIds": {shape: {kind: 'array', item: {kind: 'string'}}}
}});

export interface PaperConceptOmissionPayload {
  readonly "term": string;
  readonly "reason": string;
  readonly "evidenceItemIds": readonly (string)[];
}

export const PaperConceptOmissionPayloadSerde = defineSerde<PaperConceptOmissionPayload>({kind:'struct',denyUnknown:true,fields:{
  "term": {shape: {kind: 'string'}},
  "reason": {shape: {kind: 'string'}},
  "evidenceItemIds": {shape: {kind: 'array', item: {kind: 'string'}}}
}});

export interface ConceptSuggestionPayload {
  readonly "kind": string;
  readonly "schemaVersion": bigint;
  readonly "suggestions": readonly (ConceptSuggestion)[];
}

export const ConceptSuggestionPayloadSerde = defineSerde<ConceptSuggestionPayload>({kind:'struct',denyUnknown:true,fields:{
  "kind": {shape: {kind: 'string'}},
  "schemaVersion": {shape: {kind: 'i64'}},
  "suggestions": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => ConceptSuggestionSerde.shape}}}
}});

export interface DefinitionSuggestionPayload {
  readonly "kind": string;
  readonly "schemaVersion": bigint;
  readonly "suggestions": readonly (DefinitionSuggestion)[];
}

export const DefinitionSuggestionPayloadSerde = defineSerde<DefinitionSuggestionPayload>({kind:'struct',denyUnknown:true,fields:{
  "kind": {shape: {kind: 'string'}},
  "schemaVersion": {shape: {kind: 'i64'}},
  "suggestions": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => DefinitionSuggestionSerde.shape}}}
}});

export interface RelationSuggestionPayload {
  readonly "kind": string;
  readonly "schemaVersion": bigint;
  readonly "suggestions": readonly (RelationSuggestion)[];
}

export const RelationSuggestionPayloadSerde = defineSerde<RelationSuggestionPayload>({kind:'struct',denyUnknown:true,fields:{
  "kind": {shape: {kind: 'string'}},
  "schemaVersion": {shape: {kind: 'i64'}},
  "suggestions": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => RelationSuggestionSerde.shape}}}
}});

export interface AttentionSuggestionPayload {
  readonly "kind": string;
  readonly "schemaVersion": bigint;
  readonly "suggestions": readonly (AttentionSuggestion)[];
}

export const AttentionSuggestionPayloadSerde = defineSerde<AttentionSuggestionPayload>({kind:'struct',denyUnknown:true,fields:{
  "kind": {shape: {kind: 'string'}},
  "schemaVersion": {shape: {kind: 'i64'}},
  "suggestions": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => AttentionSuggestionSerde.shape}}}
}});

export interface ConceptSuggestion {
  readonly "id": string;
  readonly "term": string;
  readonly "language": (string | null);
  readonly "explanation": string;
  readonly "disambiguation": (string | null);
  readonly "domain": (string | null);
  readonly "tradition": (string | null);
  readonly "period": (string | null);
  readonly "epistemicRole": string;
  readonly "evidenceItemIds": readonly (string)[];
}

export const ConceptSuggestionSerde = defineSerde<ConceptSuggestion>({kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "term": {shape: {kind: 'string'}},
  "language": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true},
  "explanation": {shape: {kind: 'string'}},
  "disambiguation": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true},
  "domain": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true},
  "tradition": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true},
  "period": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true},
  "epistemicRole": {shape: {kind: 'string'}},
  "evidenceItemIds": {shape: {kind: 'array', item: {kind: 'string'}}}
}});

export interface DefinitionSuggestion {
  readonly "id": string;
  readonly "term": string;
  readonly "statement": string;
  readonly "scopeNote": (string | null);
  readonly "epistemicRole": string;
  readonly "evidenceItemIds": readonly (string)[];
}

export const DefinitionSuggestionSerde = defineSerde<DefinitionSuggestion>({kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "term": {shape: {kind: 'string'}},
  "statement": {shape: {kind: 'string'}},
  "scopeNote": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true},
  "epistemicRole": {shape: {kind: 'string'}},
  "evidenceItemIds": {shape: {kind: 'array', item: {kind: 'string'}}}
}});

export interface RelationSuggestion {
  readonly "id": string;
  readonly "subjectTerm": string;
  readonly "predicateKind": string;
  readonly "objectTerm": string;
  readonly "scopeNote": (string | null);
  readonly "epistemicRole": string;
  readonly "evidenceItemIds": readonly (string)[];
}

export const RelationSuggestionSerde = defineSerde<RelationSuggestion>({kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "subjectTerm": {shape: {kind: 'string'}},
  "predicateKind": {shape: {kind: 'string'}},
  "objectTerm": {shape: {kind: 'string'}},
  "scopeNote": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true},
  "epistemicRole": {shape: {kind: 'string'}},
  "evidenceItemIds": {shape: {kind: 'array', item: {kind: 'string'}}}
}});

export interface AttentionSuggestion {
  readonly "id": string;
  readonly "title": string;
  readonly "reason": string;
  readonly "priority": string;
  readonly "evidenceItemIds": readonly (string)[];
}

export const AttentionSuggestionSerde = defineSerde<AttentionSuggestion>({kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "title": {shape: {kind: 'string'}},
  "reason": {shape: {kind: 'string'}},
  "priority": {shape: {kind: 'string'}},
  "evidenceItemIds": {shape: {kind: 'array', item: {kind: 'string'}}}
}});

export interface ReferenceRecordCandidatePayload {
  readonly "kind": string;
  readonly "schemaVersion": bigint;
  readonly "rawText": string;
  readonly "evidenceItemIds": readonly (string)[];
  readonly "fields": readonly (ReferenceFieldCandidate)[];
  readonly "uncertainties": readonly (string)[];
}

export const ReferenceRecordCandidatePayloadSerde = defineSerde<ReferenceRecordCandidatePayload>({kind:'struct',denyUnknown:true,fields:{
  "kind": {shape: {kind: 'string'}},
  "schemaVersion": {shape: {kind: 'i64'}},
  "rawText": {shape: {kind: 'string'}},
  "evidenceItemIds": {shape: {kind: 'array', item: {kind: 'string'}}},
  "fields": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => ReferenceFieldCandidateSerde.shape}}},
  "uncertainties": {shape: {kind: 'array', item: {kind: 'string'}}}
}});

export interface ReferenceFieldCandidate {
  readonly "name": string;
  readonly "value": string;
  readonly "evidenceItemIds": readonly (string)[];
}

export const ReferenceFieldCandidateSerde = defineSerde<ReferenceFieldCandidate>({kind:'struct',denyUnknown:true,fields:{
  "name": {shape: {kind: 'string'}},
  "value": {shape: {kind: 'string'}},
  "evidenceItemIds": {shape: {kind: 'array', item: {kind: 'string'}}}
}});

export interface DerivedResearchViewCandidatePayload {
  readonly "kind": string;
  readonly "schemaVersion": bigint;
  readonly "viewKind": string;
  readonly "title": string;
  readonly "scopeNote": string;
  readonly "items": readonly (DerivedResearchViewCandidateItem)[];
}

export const DerivedResearchViewCandidatePayloadSerde = defineSerde<DerivedResearchViewCandidatePayload>({kind:'struct',denyUnknown:true,fields:{
  "kind": {shape: {kind: 'string'}},
  "schemaVersion": {shape: {kind: 'i64'}},
  "viewKind": {shape: {kind: 'string'}},
  "title": {shape: {kind: 'string'}},
  "scopeNote": {shape: {kind: 'string'}},
  "items": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => DerivedResearchViewCandidateItemSerde.shape}}}
}});

export interface DerivedResearchViewCandidateItem {
  readonly "id": string;
  readonly "text": string;
  readonly "epistemicRole": string;
  readonly "evidenceItemIds": readonly (string)[];
  readonly "hasConflict": boolean;
}

export const DerivedResearchViewCandidateItemSerde = defineSerde<DerivedResearchViewCandidateItem>({kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "text": {shape: {kind: 'string'}},
  "epistemicRole": {shape: {kind: 'string'}},
  "evidenceItemIds": {shape: {kind: 'array', item: {kind: 'string'}}},
  "hasConflict": {shape: {kind: 'bool'}}
}});

/** Original CandidatePayload::kind literal mapping. */
export function candidatePayloadKind(value: CandidatePayload): string {
  if (value !== null && typeof value === 'object' && "PaperPortrait" in value) return "paper_portrait_v1";
  if (value !== null && typeof value === 'object' && "Selection" in value) return "selection_explanation_v1";
  if (value !== null && typeof value === 'object' && "PaperOverview" in value) return "paper_overview_unit_v1";
  if (value !== null && typeof value === 'object' && "PaperConceptMap" in value) return "paper_concept_map_v1";
  if (value !== null && typeof value === 'object' && "ConceptSuggestion" in value) return "concept_suggestion_v1";
  if (value !== null && typeof value === 'object' && "DefinitionSuggestion" in value) return "definition_suggestion_v1";
  if (value !== null && typeof value === 'object' && "RelationSuggestion" in value) return "relation_suggestion_v1";
  if (value !== null && typeof value === 'object' && "AttentionSuggestion" in value) return "attention_suggestion_v1";
  if (value !== null && typeof value === 'object' && "ReferenceRecord" in value) return "reference_record_candidate_v1";
  if (value !== null && typeof value === 'object' && "DerivedResearchView" in value) return "derived_research_view_v1";
  throw new Error('invalid CandidatePayload');
}




/** Preserve the Rust enum variant even when raw payload.kind disagrees. */
export function candidatePayloadKind(value:CandidatePayload):string{
 const keys={PaperPortrait:'paper_portrait_v1',Selection:'selection_explanation_v1',PaperOverview:'paper_overview_unit_v1',PaperConceptMap:'paper_concept_map_v1',ConceptSuggestion:'concept_suggestion_v1',DefinitionSuggestion:'definition_suggestion_v1',RelationSuggestion:'relation_suggestion_v1',AttentionSuggestion:'attention_suggestion_v1',ReferenceRecord:'reference_record_candidate_v1',DerivedResearchView:'derived_research_view_v1'};
 const key=Object.keys(value)[0] as keyof typeof keys;return keys[key];
}
export function citationReference(statementId:string,evidenceItemIds:readonly string[]):CitationReference{return {statementId,evidenceItemIds};}
export function candidatePayloadCitationReferences(value:CandidatePayload):readonly CitationReference[]{
 if('PaperPortrait' in value)return value.PaperPortrait.claims.flatMap(claim=>claim.evidence.map((source,index)=>citationReference(claim.id+':e'+index,[source.evidenceItemId])));
 if('Selection' in value)return value.Selection.statements.map(item=>citationReference(item.id,item.evidenceItemIds));
 if('PaperOverview' in value)return value.PaperOverview.fields.flatMap(field=>field.statements.map(item=>citationReference(item.id,item.evidenceItemIds)));
 if('PaperConceptMap' in value){const references:CitationReference[]=[];for(const concept of value.PaperConceptMap.concepts){references.push(citationReference(concept.id,concept.evidenceItemIds));references.push(...concept.definitionClaims.map(item=>citationReference(item.id,item.evidenceItemIds)));}
 references.push(...value.PaperConceptMap.relations.map(item=>citationReference(item.id,item.evidenceItemIds)));return references;}
 if('ConceptSuggestion' in value)return value.ConceptSuggestion.suggestions.map(item=>citationReference(item.id,item.evidenceItemIds));
 if('DefinitionSuggestion' in value)return value.DefinitionSuggestion.suggestions.map(item=>citationReference(item.id,item.evidenceItemIds));
 if('RelationSuggestion' in value)return value.RelationSuggestion.suggestions.map(item=>citationReference(item.id,item.evidenceItemIds));
 if('AttentionSuggestion' in value)return value.AttentionSuggestion.suggestions.map(item=>citationReference(item.id,item.evidenceItemIds));
 if('ReferenceRecord' in value)return [citationReference('reference-record',value.ReferenceRecord.evidenceItemIds),...value.ReferenceRecord.fields.map(field=>citationReference('reference-field:'+field.name,field.evidenceItemIds))];
 return value.DerivedResearchView.items.map(item=>citationReference(item.id,item.evidenceItemIds));
}
