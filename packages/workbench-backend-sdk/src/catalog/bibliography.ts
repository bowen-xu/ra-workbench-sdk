/** Migrated from packages/workbench-native-sdk/src/catalog/bibliography.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "../json-wire.js";
import type {SerdeResult, Serde, Shape} from "../serde.js";
import {defineSerde} from "../serde.js";
import {type DataRows, DataRowsSerde} from "../data.js";

export interface CitationSearchKeys {
  readonly "literature_item_id": string;
  readonly "bound_key": (string | null);
  readonly "first_imported_key": (string | null);
  readonly "imported_keys_search_text": string;
}

export const CitationSearchKeysSerde: Serde<CitationSearchKeys> = defineSerde<CitationSearchKeys>({kind:'struct',denyUnknown:false,fields:{
  "literature_item_id": {shape: {kind: 'string'}},
  "bound_key": {shape: {kind: 'option', item: {kind: 'string'}}},
  "first_imported_key": {shape: {kind: 'option', item: {kind: 'string'}}},
  "imported_keys_search_text": {shape: {kind: 'string'}}
}});

export interface CitationSearchHit {
  readonly "literatureItemId": string;
  readonly "title": string;
  readonly "issuedYear": (number | null);
  readonly "containerTitle": string;
  readonly "importedKey": string;
  readonly "firstAuthor": string;
  readonly "hasPdf": boolean;
  readonly "hasEvidence": boolean;
  readonly "citationKey": (string | null);
}

export const CitationSearchHitSerde: Serde<CitationSearchHit> = defineSerde<CitationSearchHit>({kind:'struct',denyUnknown:true,fields:{
  "literatureItemId": {shape: {kind: 'string'}},
  "title": {shape: {kind: 'string'}},
  "issuedYear": {shape: {kind: 'option', item: {kind: 'i32'}}},
  "containerTitle": {shape: {kind: 'string'}},
  "importedKey": {shape: {kind: 'string'}},
  "firstAuthor": {shape: {kind: 'string'}},
  "hasPdf": {shape: {kind: 'bool'}},
  "hasEvidence": {shape: {kind: 'bool'}},
  "citationKey": {shape: {kind: 'option', item: {kind: 'string'}}}
}});

export type SearchInput =
  {readonly "phase": "prepare"; readonly "query": string}
  | {readonly "phase": "project"; readonly "rows": DataRows};

export const SearchInputSerde: Serde<SearchInput> = defineSerde<SearchInput>({kind:'enum',tag:"phase",variants:[
{name:"prepare",shape:{kind:'struct',denyUnknown:true,fields:{
  "query": {shape: {kind: 'string'}}
}}},
{name:"project",shape:{kind:'struct',denyUnknown:true,fields:{
  "rows": {shape: {kind: 'ref', resolve: () => DataRowsSerde.shape}}
}}}
]});

export type SearchDecision =
  {readonly "kind": "needle"; readonly "needle": string}
  | {readonly "kind": "hits"; readonly "hits": readonly (CitationSearchHit)[]};

export const SearchDecisionSerde: Serde<SearchDecision> = defineSerde<SearchDecision>({kind:'enum',tag:"kind",variants:[
{name:"needle",shape:{kind:'struct',denyUnknown:true,fields:{
  "needle": {shape: {kind: 'string'}}
}}},
{name:"hits",shape:{kind:'struct',denyUnknown:true,fields:{
  "hits": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => CitationSearchHitSerde.shape}}}
}}}
]});

export interface CandidatesInput {
  readonly "doi": string;
  readonly "title": string;
  readonly "primary": (readonly (string)[] | null);
  readonly "fallback": (readonly (string)[] | null);
}

export const CandidatesInputSerde: Serde<CandidatesInput> = defineSerde<CandidatesInput>({kind:'struct',denyUnknown:true,fields:{
  "doi": {shape: {kind: 'string'}},
  "title": {shape: {kind: 'string'}},
  "primary": {shape: {kind: 'option', item: {kind: 'array', item: {kind: 'string'}}}, required: true},
  "fallback": {shape: {kind: 'option', item: {kind: 'array', item: {kind: 'string'}}}, required: true}
}});

export type CandidatesQuery =
  "doi"
  | "title"
  | "titleFallback";

export const CandidatesQuerySerde: Serde<CandidatesQuery> = defineSerde<CandidatesQuery>({kind:'enum',variants:[
{name:"doi",shape:{kind:'unit'},unit:true},
{name:"title",shape:{kind:'unit'},unit:true},
{name:"titleFallback",shape:{kind:'unit'},unit:true}
]});

export type CandidatesPlan =
  {readonly "kind": "query"; readonly "query": CandidatesQuery; readonly "parameter": string}
  | {readonly "kind": "ready"; readonly "ids": readonly (string)[]; readonly "exactDoi": boolean};

export const CandidatesPlanSerde: Serde<CandidatesPlan> = defineSerde<CandidatesPlan>({kind:'enum',tag:"kind",variants:[
{name:"query",shape:{kind:'struct',denyUnknown:true,fields:{
  "query": {shape: {kind: 'ref', resolve: () => CandidatesQuerySerde.shape}},
  "parameter": {shape: {kind: 'string'}}
}}},
{name:"ready",shape:{kind:'struct',denyUnknown:true,fields:{
  "ids": {shape: {kind: 'array', item: {kind: 'string'}}},
  "exactDoi": {shape: {kind: 'bool'}}
}}}
]});
