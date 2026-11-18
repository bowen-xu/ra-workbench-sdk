import {rustTrim} from './rust-values.js';
/** Migrated from packages/workbench-native-sdk/src/concept_retrieval.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";

export interface ConceptRetrievalPreviewDraft {
  readonly "clientRequestId": string;
  readonly "paperId": (string | null);
  readonly "query": string;
}

export const ConceptRetrievalPreviewDraftSerde: Serde<ConceptRetrievalPreviewDraft> = defineSerde<ConceptRetrievalPreviewDraft>({kind:'struct',denyUnknown:true,fields:{
  "clientRequestId": {shape: {kind: 'string'}},
  "paperId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "query": {shape: {kind: 'string'}}
}});

export interface ConceptRetrievalSeed {
  readonly "conceptId": string;
  readonly "conceptRevision": bigint;
  readonly "label": string;
  readonly "preferredTerm": string;
  readonly "matchedBy": readonly (string)[];
  readonly "lexicalRank": (bigint | null);
  readonly "vectorRank": (bigint | null);
  readonly "vectorDistance": (number | null);
  readonly "rrfScore": number;
}

export const ConceptRetrievalSeedSerde: Serde<ConceptRetrievalSeed> = defineSerde<ConceptRetrievalSeed>({kind:'struct',denyUnknown:false,fields:{
  "conceptId": {shape: {kind: 'string'}},
  "conceptRevision": {shape: {kind: 'i64'}},
  "label": {shape: {kind: 'string'}},
  "preferredTerm": {shape: {kind: 'string'}},
  "matchedBy": {shape: {kind: 'array', item: {kind: 'string'}}},
  "lexicalRank": {shape: {kind: 'option', item: {kind: 'i64'}}, skipNone: true},
  "vectorRank": {shape: {kind: 'option', item: {kind: 'i64'}}, skipNone: true},
  "vectorDistance": {shape: {kind: 'option', item: {kind: 'f32'}}, skipNone: true},
  "rrfScore": {shape: {kind: 'f64'}}
}});

export interface ConceptRetrievalEdge {
  readonly "relationAssertionId": string;
  readonly "relationRevision": bigint;
  readonly "subjectConceptId": string;
  readonly "subjectLabel": string;
  readonly "predicateKind": string;
  readonly "objectConceptId": string;
  readonly "objectLabel": string;
  readonly "hop": bigint;
}

export const ConceptRetrievalEdgeSerde: Serde<ConceptRetrievalEdge> = defineSerde<ConceptRetrievalEdge>({kind:'struct',denyUnknown:false,fields:{
  "relationAssertionId": {shape: {kind: 'string'}},
  "relationRevision": {shape: {kind: 'i64'}},
  "subjectConceptId": {shape: {kind: 'string'}},
  "subjectLabel": {shape: {kind: 'string'}},
  "predicateKind": {shape: {kind: 'string'}},
  "objectConceptId": {shape: {kind: 'string'}},
  "objectLabel": {shape: {kind: 'string'}},
  "hop": {shape: {kind: 'i64'}}
}});

export interface ConceptRetrievalSource {
  readonly "anchorId": string;
  readonly "conceptId": string;
  readonly "conceptLabel": string;
  readonly "paperId": string;
  readonly "paperTitle": string;
  readonly "sourceKind": string;
  readonly "sourceSubjectId": string;
  readonly "sourceSubjectRevision": bigint;
  readonly "pageIndex": bigint;
  readonly "pageLabel": (string | null);
  readonly "quoteExact": string;
  readonly "contextText": string;
  readonly "selected": boolean;
  readonly "omissionReason": (string | null);
}

export const ConceptRetrievalSourceSerde: Serde<ConceptRetrievalSource> = defineSerde<ConceptRetrievalSource>({kind:'struct',denyUnknown:false,fields:{
  "anchorId": {shape: {kind: 'string'}},
  "conceptId": {shape: {kind: 'string'}},
  "conceptLabel": {shape: {kind: 'string'}},
  "paperId": {shape: {kind: 'string'}},
  "paperTitle": {shape: {kind: 'string'}},
  "sourceKind": {shape: {kind: 'string'}},
  "sourceSubjectId": {shape: {kind: 'string'}},
  "sourceSubjectRevision": {shape: {kind: 'i64'}},
  "pageIndex": {shape: {kind: 'i64'}},
  "pageLabel": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true},
  "quoteExact": {shape: {kind: 'string'}},
  "contextText": {shape: {kind: 'string'}},
  "selected": {shape: {kind: 'bool'}},
  "omissionReason": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true}
}});

export interface ConceptRetrievalPreview {
  readonly "traceId": string;
  readonly "semanticStatus": string;
  readonly "embeddingSpaceId": (string | null);
  readonly "indexGenerationId": (string | null);
  readonly "seeds": readonly (ConceptRetrievalSeed)[];
  readonly "edges": readonly (ConceptRetrievalEdge)[];
  readonly "sources": readonly (ConceptRetrievalSource)[];
  readonly "selectedSourceCount": bigint;
  readonly "externalPaperCount": bigint;
  readonly "contextSha256": string;
  readonly "expiresAt": string;
}

export const ConceptRetrievalPreviewSerde: Serde<ConceptRetrievalPreview> = defineSerde<ConceptRetrievalPreview>({kind:'struct',denyUnknown:false,fields:{
  "traceId": {shape: {kind: 'string'}},
  "semanticStatus": {shape: {kind: 'string'}},
  "embeddingSpaceId": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true},
  "indexGenerationId": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true},
  "seeds": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => ConceptRetrievalSeedSerde.shape}}},
  "edges": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => ConceptRetrievalEdgeSerde.shape}}},
  "sources": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => ConceptRetrievalSourceSerde.shape}}},
  "selectedSourceCount": {shape: {kind: 'i64'}},
  "externalPaperCount": {shape: {kind: 'i64'}},
  "contextSha256": {shape: {kind: 'string'}},
  "expiresAt": {shape: {kind: 'string'}}
}});

export interface LexicalHitV1 {
  readonly "conceptId": string;
  readonly "rank": bigint;
}

export const LexicalHitV1Serde: Serde<LexicalHitV1> = defineSerde<LexicalHitV1>({kind:'struct',denyUnknown:true,fields:{
  "conceptId": {shape: {kind: 'string'}},
  "rank": {shape: {kind: 'i64'}}
}});

export interface VectorObservationV1 {
  readonly "conceptId": string;
  readonly "subjectRevision": bigint;
  readonly "distanceBits": number;
  readonly "valid": boolean;
}

export const VectorObservationV1Serde: Serde<VectorObservationV1> = defineSerde<VectorObservationV1>({kind:'struct',denyUnknown:true,fields:{
  "conceptId": {shape: {kind: 'string'}},
  "subjectRevision": {shape: {kind: 'i64'}},
  "distanceBits": {shape: {kind: 'u32'}},
  "valid": {shape: {kind: 'bool'}}
}});

export interface CandidateRankV1 {
  readonly "conceptId": string;
  readonly "lexicalRank": (bigint | null);
  readonly "vectorRank": (bigint | null);
  readonly "vectorDistanceBits": (number | null);
  readonly "vectorRevision": (bigint | null);
}

export const CandidateRankV1Serde: Serde<CandidateRankV1> = defineSerde<CandidateRankV1>({kind:'struct',denyUnknown:true,fields:{
  "conceptId": {shape: {kind: 'string'}},
  "lexicalRank": {shape: {kind: 'option', item: {kind: 'i64'}}},
  "vectorRank": {shape: {kind: 'option', item: {kind: 'i64'}}},
  "vectorDistanceBits": {shape: {kind: 'option', item: {kind: 'u32'}}},
  "vectorRevision": {shape: {kind: 'option', item: {kind: 'i64'}}}
}});

export interface ConceptIdentityV1 {
  readonly "revision": bigint;
  readonly "label": string;
  readonly "preferredTerm": string;
}

export const ConceptIdentityV1Serde: Serde<ConceptIdentityV1> = defineSerde<ConceptIdentityV1>({kind:'struct',denyUnknown:true,fields:{
  "revision": {shape: {kind: 'i64'}},
  "label": {shape: {kind: 'string'}},
  "preferredTerm": {shape: {kind: 'string'}}
}});

export const CAPABILITY_ID = "literature.concept-retrieval";

export const CAPABILITY_VERSION = 1;

export interface VectorTargetV1 {
  readonly "embeddingSpaceId": string;
  readonly "indexGenerationId": string;
  readonly "relativeDatabasePath": string;
  readonly "dimension": bigint;
  readonly "modelId": string;
}

export const VectorTargetV1Serde: Serde<VectorTargetV1> = defineSerde<VectorTargetV1>({kind:'struct',denyUnknown:true,fields:{
  "embeddingSpaceId": {shape: {kind: 'string'}},
  "indexGenerationId": {shape: {kind: 'string'}},
  "relativeDatabasePath": {shape: {kind: 'string'}},
  "dimension": {shape: {kind: 'usize'}},
  "modelId": {shape: {kind: 'string'}}
}});

export interface GraphEdgeObservationV1 {
  readonly "relationAssertionId": string;
  readonly "relationRevision": bigint;
  readonly "subjectConceptId": string;
  readonly "subjectLabel": string;
  readonly "predicateKind": string;
  readonly "objectConceptId": string;
  readonly "objectLabel": string;
}

export const GraphEdgeObservationV1Serde: Serde<GraphEdgeObservationV1> = defineSerde<GraphEdgeObservationV1>({kind:'struct',denyUnknown:true,fields:{
  "relationAssertionId": {shape: {kind: 'string'}},
  "relationRevision": {shape: {kind: 'i64'}},
  "subjectConceptId": {shape: {kind: 'string'}},
  "subjectLabel": {shape: {kind: 'string'}},
  "predicateKind": {shape: {kind: 'string'}},
  "objectConceptId": {shape: {kind: 'string'}},
  "objectLabel": {shape: {kind: 'string'}}
}});

export interface SourceObservationV1 {
  readonly "anchorId": string;
  readonly "conceptId": string;
  readonly "conceptLabel": string;
  readonly "paperId": string;
  readonly "paperTitle": string;
  readonly "sourceSubjectId": string;
  readonly "sourceSubjectRevision": bigint;
  readonly "pageIndex": bigint;
  readonly "pageLabel": (string | null);
  readonly "quoteExact": string;
  readonly "text": string;
  readonly "detail": string;
}

export const SourceObservationV1Serde: Serde<SourceObservationV1> = defineSerde<SourceObservationV1>({kind:'struct',denyUnknown:true,fields:{
  "anchorId": {shape: {kind: 'string'}},
  "conceptId": {shape: {kind: 'string'}},
  "conceptLabel": {shape: {kind: 'string'}},
  "paperId": {shape: {kind: 'string'}},
  "paperTitle": {shape: {kind: 'string'}},
  "sourceSubjectId": {shape: {kind: 'string'}},
  "sourceSubjectRevision": {shape: {kind: 'i64'}},
  "pageIndex": {shape: {kind: 'i64'}},
  "pageLabel": {shape: {kind: 'option', item: {kind: 'string'}}},
  "quoteExact": {shape: {kind: 'string'}},
  "text": {shape: {kind: 'string'}},
  "detail": {shape: {kind: 'string'}}
}});

export type ConceptRetrievalInputV1 =
  {readonly "stage": "validateDraft"; readonly "draft": ConceptRetrievalPreviewDraft}
  | {readonly "stage": "validatePaper"; readonly "exists": boolean}
  | {readonly "stage": "rankCandidates"; readonly "lexical_ids": readonly (string)[]; readonly "vector_hits": readonly (VectorObservationV1)[]}
  | {readonly "stage": "selectSeeds"; readonly "candidates": readonly (readonly [CandidateRankV1, (ConceptIdentityV1 | null)])[]}
  | {readonly "stage": "projectGraph"; readonly "seed_ids": readonly (string)[]; readonly "edges": readonly (GraphEdgeObservationV1)[]}
  | {readonly "stage": "projectSources"; readonly "paper_id": (string | null); readonly "seeds": readonly (ConceptRetrievalSeed)[]; readonly "edges": readonly (ConceptRetrievalEdge)[]; readonly "definitions": readonly (SourceObservationV1)[]; readonly "usages": readonly (SourceObservationV1)[]};

export const ConceptRetrievalInputV1Serde: Serde<ConceptRetrievalInputV1> = defineSerde<ConceptRetrievalInputV1>({kind:'enum',tag:"stage",variants:[
{name:"validateDraft",shape:{kind:'struct',denyUnknown:true,fields:{
  "draft": {shape: {kind: 'ref', resolve: () => ConceptRetrievalPreviewDraftSerde.shape}}
}}},
{name:"validatePaper",shape:{kind:'struct',denyUnknown:true,fields:{
  "exists": {shape: {kind: 'bool'}}
}}},
{name:"rankCandidates",shape:{kind:'struct',denyUnknown:true,fields:{
  "lexical_ids": {shape: {kind: 'array', item: {kind: 'string'}}},
  "vector_hits": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => VectorObservationV1Serde.shape}}}
}}},
{name:"selectSeeds",shape:{kind:'struct',denyUnknown:true,fields:{
  "candidates": {shape: {kind: 'array', item: {kind: 'tuple', items: [{kind: 'ref', resolve: () => CandidateRankV1Serde.shape}, {kind: 'option', item: {kind: 'ref', resolve: () => ConceptIdentityV1Serde.shape}}]}}}
}}},
{name:"projectGraph",shape:{kind:'struct',denyUnknown:true,fields:{
  "seed_ids": {shape: {kind: 'array', item: {kind: 'string'}}},
  "edges": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => GraphEdgeObservationV1Serde.shape}}}
}}},
{name:"projectSources",shape:{kind:'struct',denyUnknown:true,fields:{
  "paper_id": {shape: {kind: 'option', item: {kind: 'string'}}},
  "seeds": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => ConceptRetrievalSeedSerde.shape}}},
  "edges": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => ConceptRetrievalEdgeSerde.shape}}},
  "definitions": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => SourceObservationV1Serde.shape}}},
  "usages": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => SourceObservationV1Serde.shape}}}
}}}
]});

export type ConceptRetrievalDecisionV1 =
  {readonly "stage": "rejected"; readonly "message": string}
  | {readonly "stage": "query"; readonly "query": string; readonly "fts_query": string; readonly "query_sha256": string}
  | {readonly "stage": "paperValidated"}
  | {readonly "stage": "candidates"; readonly "candidates": readonly (CandidateRankV1)[]}
  | {readonly "stage": "seeds"; readonly "seeds": readonly (ConceptRetrievalSeed)[]}
  | {readonly "stage": "graph"; readonly "edges": readonly (ConceptRetrievalEdge)[]; readonly "concept_ids": readonly (string)[]}
  | {readonly "stage": "trace"; readonly "sources": readonly (ConceptRetrievalSource)[]; readonly "selected_source_count": bigint; readonly "external_paper_count": bigint; readonly "context_text": string; readonly "context_sha256": string; readonly "config_json": string};

export const ConceptRetrievalDecisionV1Serde: Serde<ConceptRetrievalDecisionV1> = defineSerde<ConceptRetrievalDecisionV1>({kind:'enum',tag:"stage",variants:[
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "message": {shape: {kind: 'string'}}
}}},
{name:"query",shape:{kind:'struct',denyUnknown:true,fields:{
  "query": {shape: {kind: 'string'}},
  "fts_query": {shape: {kind: 'string'}},
  "query_sha256": {shape: {kind: 'string'}}
}}},
{name:"paperValidated",shape:{kind:'unit'},unit:true},
{name:"candidates",shape:{kind:'struct',denyUnknown:true,fields:{
  "candidates": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => CandidateRankV1Serde.shape}}}
}}},
{name:"seeds",shape:{kind:'struct',denyUnknown:true,fields:{
  "seeds": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => ConceptRetrievalSeedSerde.shape}}}
}}},
{name:"graph",shape:{kind:'struct',denyUnknown:true,fields:{
  "edges": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => ConceptRetrievalEdgeSerde.shape}}},
  "concept_ids": {shape: {kind: 'array', item: {kind: 'string'}}}
}}},
{name:"trace",shape:{kind:'struct',denyUnknown:true,fields:{
  "sources": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => ConceptRetrievalSourceSerde.shape}}},
  "selected_source_count": {shape: {kind: 'i64'}},
  "external_paper_count": {shape: {kind: 'i64'}},
  "context_text": {shape: {kind: 'string'}},
  "context_sha256": {shape: {kind: 'string'}},
  "config_json": {shape: {kind: 'string'}}
}}}
]});

export interface ConceptRetrievalWireInputV1 {
  readonly "cborBase64": string;
}

export const ConceptRetrievalWireInputV1Serde: Serde<ConceptRetrievalWireInputV1> = defineSerde<ConceptRetrievalWireInputV1>({kind:'struct',denyUnknown:true,fields:{
  "cborBase64": {shape: {kind: 'string'}}
}});

export interface ConceptRetrievalWireOutcomeV1 {
  readonly "input": ConceptRetrievalWireInputV1;
  readonly "decisionCborBase64": string;
}

export const ConceptRetrievalWireOutcomeV1Serde: Serde<ConceptRetrievalWireOutcomeV1> = defineSerde<ConceptRetrievalWireOutcomeV1>({kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => ConceptRetrievalWireInputV1Serde.shape}},
  "decisionCborBase64": {shape: {kind: 'string'}}
}});

export function decodeTraceMatchKinds(value:string):readonly string[]{
 let parsed:unknown;try{parsed=JSON.parse(value);}catch{throw new Error('检索 trace 的匹配方式已损坏');}
 if(!Array.isArray(parsed)||parsed.some(v=>typeof v!=='string'))throw new Error('检索 trace 的匹配方式已损坏');
 if(parsed.length===0||parsed.some(v=>v!=='lexical'&&v!=='vector'))throw new Error('检索 trace 的匹配方式无效');return parsed;
}
export function validateTraceSemanticStatus(value:string):void{if(value!=='used'&&value!=='unavailable')throw new Error('检索 trace 的语义状态无效');}
export function validateTraceId(value:string):void{if(rustTrim(value)===''||new TextEncoder().encode(value).length>160)throw new Error('概念网络检索 trace ID 无效');}
