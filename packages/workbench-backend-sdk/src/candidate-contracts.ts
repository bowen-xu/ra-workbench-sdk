/** Migrated from packages/workbench-native-sdk/src/candidate_contracts.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";

export const GENERIC_OVERVIEW_FIELDS = ["research_question" , "approach" , "key_result" , "conclusion" , "limitation" , "open_question" ,];

export const OVERVIEW_FIELDS = ["research_question" , "approach" , "key_result" , "conclusion" , "limitation" , "open_question" , "argument" , "objection" , "response" ,];

export const RELATION_PREDICATE_KINDS = ["broader_than" , "narrower_than" , "competes_with" , "historically_derived_from" , "approximately_corresponds_to" , "defines" , "discusses" , "supports" , "opposes" , "related_to" , "depends_on" , "builds_on" , "extends" , "redefines" , "contrasts_with" , "part_of" ,];

export type CandidateValidationError =
  {readonly "kind": "invalidInput"; readonly "detail": string}
  | {readonly "kind": "validation"; readonly "detail": {readonly "path": string; readonly "message": string}};

export const CandidateValidationErrorSerde = defineSerde<CandidateValidationError>({kind:'enum',tag:"kind",content:"detail",variants:[
{name:"invalidInput",shape:{kind: 'string'}},
{name:"validation",shape:{kind:'struct',denyUnknown:true,fields:{
  "path": {shape: {kind: 'string'}},
  "message": {shape: {kind: 'string'}}
}}}
]});

export interface EvidenceQuote {
  readonly "citationKey": string;
  readonly "quoteExact": string;
}

export const EvidenceQuoteSerde = defineSerde<EvidenceQuote>({kind:'struct',denyUnknown:true,fields:{
  "citationKey": {shape: {kind: 'string'}},
  "quoteExact": {shape: {kind: 'string'}}
}});

export type {AtomicStatement} from "./candidate-contracts/payloads.js";
export {AtomicStatementSerde} from "./candidate-contracts/payloads.js";
export type {AttentionSuggestion} from "./candidate-contracts/payloads.js";
export {AttentionSuggestionSerde} from "./candidate-contracts/payloads.js";
export type {AttentionSuggestionPayload} from "./candidate-contracts/payloads.js";
export {AttentionSuggestionPayloadSerde} from "./candidate-contracts/payloads.js";
export type {CandidatePayload} from "./candidate-contracts/payloads.js";
export {CandidatePayloadSerde} from "./candidate-contracts/payloads.js";
export type {CitationReference} from "./candidate-contracts/payloads.js";
export {CitationReferenceSerde} from "./candidate-contracts/payloads.js";
export type {ConceptSuggestion} from "./candidate-contracts/payloads.js";
export {ConceptSuggestionSerde} from "./candidate-contracts/payloads.js";
export type {ConceptSuggestionPayload} from "./candidate-contracts/payloads.js";
export {ConceptSuggestionPayloadSerde} from "./candidate-contracts/payloads.js";
export type {CustomDimension} from "./candidate-contracts/payloads.js";
export {CustomDimensionSerde} from "./candidate-contracts/payloads.js";
export type {DefinitionSuggestion} from "./candidate-contracts/payloads.js";
export {DefinitionSuggestionSerde} from "./candidate-contracts/payloads.js";
export type {DefinitionSuggestionPayload} from "./candidate-contracts/payloads.js";
export {DefinitionSuggestionPayloadSerde} from "./candidate-contracts/payloads.js";
export type {DerivedResearchViewCandidateItem} from "./candidate-contracts/payloads.js";
export {DerivedResearchViewCandidateItemSerde} from "./candidate-contracts/payloads.js";
export type {DerivedResearchViewCandidatePayload} from "./candidate-contracts/payloads.js";
export {DerivedResearchViewCandidatePayloadSerde} from "./candidate-contracts/payloads.js";
export type {PaperConceptMapPayload} from "./candidate-contracts/payloads.js";
export {PaperConceptMapPayloadSerde} from "./candidate-contracts/payloads.js";
export type {PaperConceptOmissionPayload} from "./candidate-contracts/payloads.js";
export {PaperConceptOmissionPayloadSerde} from "./candidate-contracts/payloads.js";
export type {PaperConceptPayload} from "./candidate-contracts/payloads.js";
export {PaperConceptPayloadSerde} from "./candidate-contracts/payloads.js";
export type {PaperConceptRelationPayload} from "./candidate-contracts/payloads.js";
export {PaperConceptRelationPayloadSerde} from "./candidate-contracts/payloads.js";
export type {PaperConceptSurfaceFormPayload} from "./candidate-contracts/payloads.js";
export {PaperConceptSurfaceFormPayloadSerde} from "./candidate-contracts/payloads.js";
export type {PaperDefinitionPayload} from "./candidate-contracts/payloads.js";
export {PaperDefinitionPayloadSerde} from "./candidate-contracts/payloads.js";
export type {PaperOverviewField} from "./candidate-contracts/payloads.js";
export {PaperOverviewFieldSerde} from "./candidate-contracts/payloads.js";
export type {PaperOverviewPayload} from "./candidate-contracts/payloads.js";
export {PaperOverviewPayloadSerde} from "./candidate-contracts/payloads.js";
export type {PaperPortraitPayload} from "./candidate-contracts/payloads.js";
export {PaperPortraitPayloadSerde} from "./candidate-contracts/payloads.js";
export type {PaperReferenceMentionPayload} from "./candidate-contracts/payloads.js";
export {PaperReferenceMentionPayloadSerde} from "./candidate-contracts/payloads.js";
export type {PortraitClaim} from "./candidate-contracts/payloads.js";
export {PortraitClaimSerde} from "./candidate-contracts/payloads.js";
export type {PortraitEvidence} from "./candidate-contracts/payloads.js";
export {PortraitEvidenceSerde} from "./candidate-contracts/payloads.js";
export type {ReferenceFieldCandidate} from "./candidate-contracts/payloads.js";
export {ReferenceFieldCandidateSerde} from "./candidate-contracts/payloads.js";
export type {ReferenceRecordCandidatePayload} from "./candidate-contracts/payloads.js";
export {ReferenceRecordCandidatePayloadSerde} from "./candidate-contracts/payloads.js";
export type {RelationSuggestion} from "./candidate-contracts/payloads.js";
export {RelationSuggestionSerde} from "./candidate-contracts/payloads.js";
export type {RelationSuggestionPayload} from "./candidate-contracts/payloads.js";
export {RelationSuggestionPayloadSerde} from "./candidate-contracts/payloads.js";
export type {SelectionExplanationPayload} from "./candidate-contracts/payloads.js";
export {SelectionExplanationPayloadSerde} from "./candidate-contracts/payloads.js";
export type {TemplateField} from "./candidate-contracts/payloads.js";
export {TemplateFieldSerde} from "./candidate-contracts/payloads.js";
export type {AiOverviewProfileContext} from "./candidate-contracts/template.js";
export {AiOverviewProfileContextSerde} from "./candidate-contracts/template.js";
export type {AiReadingProfileRef} from "./candidate-contracts/template.js";
export {AiReadingProfileRefSerde} from "./candidate-contracts/template.js";
export type {PaperTemplateRef} from "./candidate-contracts/template.js";
export {PaperTemplateRefSerde} from "./candidate-contracts/template.js";
export type {PaperTemplateSnapshot} from "./candidate-contracts/template.js";
export {PaperTemplateSnapshotSerde} from "./candidate-contracts/template.js";
export type {template_field_identity} from "./candidate-contracts/template-wire.js";
export {template_field_identitySerde} from "./candidate-contracts/template-wire.js";
export type {valid_template_color} from "./candidate-contracts/template-wire.js";
export {valid_template_colorSerde} from "./candidate-contracts/template-wire.js";
export type {valid_template_snapshot} from "./candidate-contracts/template-wire.js";
export {valid_template_snapshotSerde} from "./candidate-contracts/template-wire.js";


/** Original thiserror Display messages, without platform ownership. */
export function candidateValidationErrorMessage(value:CandidateValidationError):string{
 if(value["kind"]==="invalidInput")return ""+String(value["detail"])+"";
 if(value["kind"]==="validation")return ""+String(value["detail"]["path"])+": "+String(value["detail"]["message"])+"";
 throw new Error('invalid CandidateValidationError');
}
