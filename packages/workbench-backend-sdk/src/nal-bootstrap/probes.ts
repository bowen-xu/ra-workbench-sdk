/** Migrated from packages/workbench-native-sdk/src/nal_bootstrap/probes.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "../json-wire.js";
import type {SerdeResult, Serde, Shape} from "../serde.js";
import {defineSerde} from "../serde.js";
import {type BootstrapRejectionV1, BootstrapRejectionV1Serde} from "./plans.js";
import {type SourceProbe, SourceProbeSerde} from "../nal-bootstrap.js";
import {type BootstrapPhaseV1, BootstrapPhaseV1Serde} from "../nal-bootstrap.js";
import {type BootstrapStopV1, BootstrapStopV1Serde} from "./plans.js";
import {type KnowledgeTerm, KnowledgeTermSerde} from "../knowledge-snapshot.js";

export type ConceptCallKeyV1 =
  {readonly "kind": "membership"; }
  | {readonly "kind": "tagged"; }
  | {readonly "kind": "collection"; readonly "sourceId": string}
  | {readonly "kind": "linkedPredicate"; }
  | {readonly "kind": "typePredicate"; readonly "sourceId": string}
  | {readonly "kind": "subFieldPredicate"; }
  | {readonly "kind": "repairPredicate"; };

export const ConceptCallKeyV1Serde: Serde<ConceptCallKeyV1> = defineSerde<ConceptCallKeyV1>({kind:'enum',tag:"kind",variants:[
{name:"membership",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"tagged",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"collection",shape:{kind:'struct',denyUnknown:true,fields:{
  "sourceId": {shape: {kind: 'string'}}
}}},
{name:"linkedPredicate",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"typePredicate",shape:{kind:'struct',denyUnknown:true,fields:{
  "sourceId": {shape: {kind: 'string'}}
}}},
{name:"subFieldPredicate",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"repairPredicate",shape:{kind:'struct',denyUnknown:true,fields:{

}}}
]});

export interface TermLookupKeyV1 {
  readonly "normalizedText": string;
  readonly "language": string;
}

export const TermLookupKeyV1Serde: Serde<TermLookupKeyV1> = defineSerde<TermLookupKeyV1>({kind:'struct',denyUnknown:true,fields:{
  "normalizedText": {shape: {kind: 'string'}},
  "language": {shape: {kind: 'string'}}
}});

export type TermValidationV1 =
  {readonly "kind": "prepared"; readonly "trimmedText": string; readonly "normalizedText": string; readonly "language": string}
  | {readonly "kind": "rejected"; readonly "reason": BootstrapRejectionV1};

export const TermValidationV1Serde: Serde<TermValidationV1> = defineSerde<TermValidationV1>({kind:'enum',tag:"kind",variants:[
{name:"prepared",shape:{kind:'struct',denyUnknown:true,fields:{
  "trimmedText": {shape: {kind: 'string'}},
  "normalizedText": {shape: {kind: 'string'}},
  "language": {shape: {kind: 'string'}}
}}},
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "reason": {shape: {kind: 'ref', resolve: () => BootstrapRejectionV1Serde.shape}}
}}}
]});

export interface ConceptIntentV1 {
  readonly "key": ConceptCallKeyV1;
  readonly "label": string;
  readonly "explanation": string;
  readonly "term": TermValidationV1;
}

export const ConceptIntentV1Serde: Serde<ConceptIntentV1> = defineSerde<ConceptIntentV1>({kind:'struct',denyUnknown:true,fields:{
  "key": {shape: {kind: 'ref', resolve: () => ConceptCallKeyV1Serde.shape}},
  "label": {shape: {kind: 'string'}},
  "explanation": {shape: {kind: 'string'}},
  "term": {shape: {kind: 'ref', resolve: () => TermValidationV1Serde.shape}}
}});

export interface PreparedSemanticSpaceV1 {
  readonly "id": string;
  readonly "region": string;
  readonly "modelId": string;
  readonly "dimension": bigint;
  readonly "instructionSetVersion": string;
}

export const PreparedSemanticSpaceV1Serde: Serde<PreparedSemanticSpaceV1> = defineSerde<PreparedSemanticSpaceV1>({kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "region": {shape: {kind: 'string'}},
  "modelId": {shape: {kind: 'string'}},
  "dimension": {shape: {kind: 'i64'}},
  "instructionSetVersion": {shape: {kind: 'string'}}
}});

export interface BootstrapProbePreparationV1 {
  readonly "concepts": readonly (ConceptIntentV1)[];
  readonly "termKeys": readonly (TermLookupKeyV1)[];
  readonly "statementCount": bigint;
  readonly "representationRenderVersion": string;
  readonly "semanticNamespace": string;
  readonly "semanticSpace": SourceProbe<(PreparedSemanticSpaceV1 | null)>;
  readonly "earliestUnavailable": (BootstrapPhaseV1 | null);
  readonly "terminal": (BootstrapStopV1 | null);
}

export const BootstrapProbePreparationV1Serde: Serde<BootstrapProbePreparationV1> = defineSerde<BootstrapProbePreparationV1>({kind:'struct',denyUnknown:true,fields:{
  "concepts": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => ConceptIntentV1Serde.shape}}},
  "termKeys": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => TermLookupKeyV1Serde.shape}}},
  "statementCount": {shape: {kind: 'usize'}},
  "representationRenderVersion": {shape: {kind: 'string'}},
  "semanticNamespace": {shape: {kind: 'string'}},
  "semanticSpace": {shape: {kind: 'ref', resolve: () => SourceProbeSerde({kind: 'option', item: {kind: 'ref', resolve: () => PreparedSemanticSpaceV1Serde.shape}}).shape}},
  "earliestUnavailable": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => BootstrapPhaseV1Serde.shape}}},
  "terminal": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => BootstrapStopV1Serde.shape}}}
}});

export interface TermLookupFactV1 {
  readonly "key": TermLookupKeyV1;
  readonly "result": SourceProbe<(KnowledgeTerm | null)>;
  readonly "failurePhase": (BootstrapPhaseV1 | null);
}

export const TermLookupFactV1Serde: Serde<TermLookupFactV1> = defineSerde<TermLookupFactV1>({kind:'struct',denyUnknown:true,fields:{
  "key": {shape: {kind: 'ref', resolve: () => TermLookupKeyV1Serde.shape}},
  "result": {shape: {kind: 'ref', resolve: () => SourceProbeSerde({kind: 'option', item: {kind: 'ref', resolve: () => KnowledgeTermSerde.shape}}).shape}},
  "failurePhase": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => BootstrapPhaseV1Serde.shape}}}
}});

export interface ExistingGenerationV1 {
  readonly "id": string;
  readonly "embeddingSpaceId": string;
  readonly "generation": bigint;
}

export const ExistingGenerationV1Serde: Serde<ExistingGenerationV1> = defineSerde<ExistingGenerationV1>({kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "embeddingSpaceId": {shape: {kind: 'string'}},
  "generation": {shape: {kind: 'i64'}}
}});

export interface ConceptSemanticFactV1 {
  readonly "key": ConceptCallKeyV1;
  readonly "representation": SourceProbe<(string | null)>;
  readonly "queueJob": SourceProbe<(string | null)>;
}

export const ConceptSemanticFactV1Serde: Serde<ConceptSemanticFactV1> = defineSerde<ConceptSemanticFactV1>({kind:'struct',denyUnknown:true,fields:{
  "key": {shape: {kind: 'ref', resolve: () => ConceptCallKeyV1Serde.shape}},
  "representation": {shape: {kind: 'ref', resolve: () => SourceProbeSerde({kind: 'option', item: {kind: 'string'}}).shape}},
  "queueJob": {shape: {kind: 'ref', resolve: () => SourceProbeSerde({kind: 'option', item: {kind: 'string'}}).shape}}
}});

export interface BootstrapProbeFactsV1 {
  readonly "terms": readonly (TermLookupFactV1)[];
  readonly "generation": SourceProbe<(ExistingGenerationV1 | null)>;
  readonly "nextGeneration": SourceProbe<bigint>;
  readonly "concepts": readonly (ConceptSemanticFactV1)[];
}

export const BootstrapProbeFactsV1Serde: Serde<BootstrapProbeFactsV1> = defineSerde<BootstrapProbeFactsV1>({kind:'struct',denyUnknown:true,fields:{
  "terms": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => TermLookupFactV1Serde.shape}}},
  "generation": {shape: {kind: 'ref', resolve: () => SourceProbeSerde({kind: 'option', item: {kind: 'ref', resolve: () => ExistingGenerationV1Serde.shape}}).shape}},
  "nextGeneration": {shape: {kind: 'ref', resolve: () => SourceProbeSerde({kind: 'i64'}).shape}},
  "concepts": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => ConceptSemanticFactV1Serde.shape}}}
}});

export interface ConceptIdentitySlotsV1 {
  readonly "key": ConceptCallKeyV1;
  readonly "termId": string;
  readonly "termRevisionId": string;
  readonly "conceptId": string;
  readonly "conceptRevisionId": string;
  readonly "representationId": string;
  readonly "recordId": string;
  readonly "jobId": string;
}

export const ConceptIdentitySlotsV1Serde: Serde<ConceptIdentitySlotsV1> = defineSerde<ConceptIdentitySlotsV1>({kind:'struct',denyUnknown:true,fields:{
  "key": {shape: {kind: 'ref', resolve: () => ConceptCallKeyV1Serde.shape}},
  "termId": {shape: {kind: 'string'}},
  "termRevisionId": {shape: {kind: 'string'}},
  "conceptId": {shape: {kind: 'string'}},
  "conceptRevisionId": {shape: {kind: 'string'}},
  "representationId": {shape: {kind: 'string'}},
  "recordId": {shape: {kind: 'string'}},
  "jobId": {shape: {kind: 'string'}}
}});

export interface BootstrapIdentitiesV1 {
  readonly "concepts": readonly (ConceptIdentitySlotsV1)[];
  readonly "generationId": (string | null);
  readonly "statementIds": readonly (string)[];
}

export const BootstrapIdentitiesV1Serde: Serde<BootstrapIdentitiesV1> = defineSerde<BootstrapIdentitiesV1>({kind:'struct',denyUnknown:true,fields:{
  "concepts": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => ConceptIdentitySlotsV1Serde.shape}}},
  "generationId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "statementIds": {shape: {kind: 'array', item: {kind: 'string'}}}
}});
