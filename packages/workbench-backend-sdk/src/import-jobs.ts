/** Migrated from packages/workbench-native-sdk/src/import_jobs.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";
import {type CatalogDraft, CatalogDraftSerde} from "./catalog-save.js";
import {type CatalogSaveInput, CatalogSaveInputSerde} from "./catalog-save.js";
import {type CatalogSaveOutcome, CatalogSaveOutcomeSerde} from "./catalog-save.js";
import {type DataRows, DataRowsSerde} from "./data.js";

export const CAPABILITY_ID = "literature.import-jobs";

export const CAPABILITY_VERSION = 1;

export interface ImportedResult {
  readonly "inputLabel": string;
  readonly "rawInput": string;
  readonly "state": string;
  readonly "itemId": (string | null);
  readonly "errorMessage": (string | null);
}

export const ImportedResultSerde: Serde<ImportedResult> = defineSerde<ImportedResult>({kind:'struct',denyUnknown:false,fields:{
  "inputLabel": {shape: {kind: 'string'}},
  "rawInput": {shape: {kind: 'string'}},
  "state": {shape: {kind: 'string'}},
  "itemId": {shape: {kind: 'option', item: {kind: 'string'}}},
  "errorMessage": {shape: {kind: 'option', item: {kind: 'string'}}}
}});

export interface ImportedJob {
  readonly "id": string;
  readonly "state": string;
  readonly "sourceKind": string;
  readonly "totalCount": bigint;
  readonly "completedCount": bigint;
  readonly "cancellationRequested": boolean;
  readonly "results": readonly (ImportedResult)[];
  readonly "createdAt": string;
  readonly "updatedAt": string;
}

export const ImportedJobSerde: Serde<ImportedJob> = defineSerde<ImportedJob>({kind:'struct',denyUnknown:false,fields:{
  "id": {shape: {kind: 'string'}},
  "state": {shape: {kind: 'string'}},
  "sourceKind": {shape: {kind: 'string'}},
  "totalCount": {shape: {kind: 'usize'}},
  "completedCount": {shape: {kind: 'usize'}},
  "cancellationRequested": {shape: {kind: 'bool'}},
  "results": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => ImportedResultSerde.shape}}},
  "createdAt": {shape: {kind: 'string'}},
  "updatedAt": {shape: {kind: 'string'}}
}});

export type ImportJobsRequestV1 =
  {readonly "kind": "bibtex"; readonly "drafts": readonly (CatalogDraft)[]}
  | {readonly "kind": "get"; readonly "id": string}
  | {readonly "kind": "list"; }
  | {readonly "kind": "cancel"; readonly "id": string};

export const ImportJobsRequestV1Serde: Serde<ImportJobsRequestV1> = defineSerde<ImportJobsRequestV1>({kind:'enum',tag:"kind",variants:[
{name:"bibtex",shape:{kind:'struct',denyUnknown:true,fields:{
  "drafts": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => CatalogDraftSerde.shape}}}
}}},
{name:"get",shape:{kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}}
}}},
{name:"list",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"cancel",shape:{kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}}
}}}
]});

export type ImportJobsResultV1 =
  {readonly "kind": "job"; readonly "job": ImportedJob}
  | {readonly "kind": "jobs"; readonly "jobs": readonly (ImportedJob)[]}
  | {readonly "kind": "done"; };

export const ImportJobsResultV1Serde: Serde<ImportJobsResultV1> = defineSerde<ImportJobsResultV1>({kind:'enum',tag:"kind",variants:[
{name:"job",shape:{kind:'struct',denyUnknown:true,fields:{
  "job": {shape: {kind: 'ref', resolve: () => ImportedJobSerde.shape}}
}}},
{name:"jobs",shape:{kind:'struct',denyUnknown:true,fields:{
  "jobs": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => ImportedJobSerde.shape}}}
}}},
{name:"done",shape:{kind:'struct',denyUnknown:true,fields:{

}}}
]});

export interface PrepareBibtexInputV1 {
  readonly "inputs": readonly (CatalogSaveInput)[];
}

export const PrepareBibtexInputV1Serde: Serde<PrepareBibtexInputV1> = defineSerde<PrepareBibtexInputV1>({kind:'struct',denyUnknown:true,fields:{
  "inputs": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => CatalogSaveInputSerde.shape}}}
}});

export interface PreparedBibtexEntryV1 {
  readonly "inputLabel": string;
  readonly "rawInput": string;
  readonly "save": CatalogSaveOutcome;
}

export const PreparedBibtexEntryV1Serde: Serde<PreparedBibtexEntryV1> = defineSerde<PreparedBibtexEntryV1>({kind:'struct',denyUnknown:true,fields:{
  "inputLabel": {shape: {kind: 'string'}},
  "rawInput": {shape: {kind: 'string'}},
  "save": {shape: {kind: 'ref', resolve: () => CatalogSaveOutcomeSerde.shape}}
}});

export interface ImportFinishStatesV1 {
  readonly "noFailed": string;
  readonly "noImported": string;
  readonly "mixed": string;
}

export const ImportFinishStatesV1Serde: Serde<ImportFinishStatesV1> = defineSerde<ImportFinishStatesV1>({kind:'struct',denyUnknown:true,fields:{
  "noFailed": {shape: {kind: 'string'}},
  "noImported": {shape: {kind: 'string'}},
  "mixed": {shape: {kind: 'string'}}
}});

export interface ImportJobRulesV1 {
  readonly "sourceKind": string;
  readonly "importedState": string;
  readonly "failedState": string;
  readonly "finishStates": ImportFinishStatesV1;
  readonly "notFoundMessage": string;
  readonly "emptyTitleMessage": string;
  readonly "unsupportedTypePrefix": string;
  readonly "databaseErrorPrefix": string;
}

export const ImportJobRulesV1Serde: Serde<ImportJobRulesV1> = defineSerde<ImportJobRulesV1>({kind:'struct',denyUnknown:true,fields:{
  "sourceKind": {shape: {kind: 'string'}},
  "importedState": {shape: {kind: 'string'}},
  "failedState": {shape: {kind: 'string'}},
  "finishStates": {shape: {kind: 'ref', resolve: () => ImportFinishStatesV1Serde.shape}},
  "notFoundMessage": {shape: {kind: 'string'}},
  "emptyTitleMessage": {shape: {kind: 'string'}},
  "unsupportedTypePrefix": {shape: {kind: 'string'}},
  "databaseErrorPrefix": {shape: {kind: 'string'}}
}});

export interface PreparedBibtexV1 {
  readonly "entries": readonly (PreparedBibtexEntryV1)[];
  readonly "rules": ImportJobRulesV1;
}

export const PreparedBibtexV1Serde: Serde<PreparedBibtexV1> = defineSerde<PreparedBibtexV1>({kind:'struct',denyUnknown:true,fields:{
  "entries": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => PreparedBibtexEntryV1Serde.shape}}},
  "rules": {shape: {kind: 'ref', resolve: () => ImportJobRulesV1Serde.shape}}
}});

export type ImportJobsRejectionV1 =
  {readonly "kind": "emptyTitle"; };

export const ImportJobsRejectionV1Serde: Serde<ImportJobsRejectionV1> = defineSerde<ImportJobsRejectionV1>({kind:'enum',tag:"kind",variants:[
{name:"emptyTitle",shape:{kind:'struct',denyUnknown:true,fields:{

}}}
]});

export type BibtexPreparationV1 =
  {readonly "status": "ready"; readonly "plan": PreparedBibtexV1}
  | {readonly "status": "rejected"; readonly "reason": ImportJobsRejectionV1; readonly "message": string};

export const BibtexPreparationV1Serde: Serde<BibtexPreparationV1> = defineSerde<BibtexPreparationV1>({kind:'enum',tag:"status",variants:[
{name:"ready",shape:{kind:'struct',denyUnknown:true,fields:{
  "plan": {shape: {kind: 'ref', resolve: () => PreparedBibtexV1Serde.shape}}
}}},
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "reason": {shape: {kind: 'ref', resolve: () => ImportJobsRejectionV1Serde.shape}},
  "message": {shape: {kind: 'string'}}
}}}
]});

export interface ImportJobRowsV1 {
  readonly "header": DataRows;
  readonly "results": (DataRows | null);
}

export const ImportJobRowsV1Serde: Serde<ImportJobRowsV1> = defineSerde<ImportJobRowsV1>({kind:'struct',denyUnknown:true,fields:{
  "header": {shape: {kind: 'ref', resolve: () => DataRowsSerde.shape}},
  "results": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => DataRowsSerde.shape}}}
}});

export type ImportJobsProjectionInputV1 =
  {readonly "kind": "job"; readonly "expectedId": string; readonly "rows": ImportJobRowsV1}
  | {readonly "kind": "jobs"; readonly "expectedIds": readonly (string)[]; readonly "rows": readonly (ImportJobRowsV1)[]}
  | {readonly "kind": "cancel"; readonly "affectedRows": bigint};

export const ImportJobsProjectionInputV1Serde: Serde<ImportJobsProjectionInputV1> = defineSerde<ImportJobsProjectionInputV1>({kind:'enum',tag:"kind",variants:[
{name:"job",shape:{kind:'struct',denyUnknown:true,fields:{
  "expectedId": {shape: {kind: 'string'}},
  "rows": {shape: {kind: 'ref', resolve: () => ImportJobRowsV1Serde.shape}}
}}},
{name:"jobs",shape:{kind:'struct',denyUnknown:true,fields:{
  "expectedIds": {shape: {kind: 'array', item: {kind: 'string'}}},
  "rows": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => ImportJobRowsV1Serde.shape}}}
}}},
{name:"cancel",shape:{kind:'struct',denyUnknown:true,fields:{
  "affectedRows": {shape: {kind: 'u64'}}
}}}
]});

export type ImportJobsProjectionOutcomeV1 =
  {readonly "status": "success"; readonly "result": ImportJobsResultV1}
  | {readonly "status": "notFound"; readonly "message": string};

export const ImportJobsProjectionOutcomeV1Serde: Serde<ImportJobsProjectionOutcomeV1> = defineSerde<ImportJobsProjectionOutcomeV1>({kind:'enum',tag:"status",variants:[
{name:"success",shape:{kind:'struct',denyUnknown:true,fields:{
  "result": {shape: {kind: 'ref', resolve: () => ImportJobsResultV1Serde.shape}}
}}},
{name:"notFound",shape:{kind:'struct',denyUnknown:true,fields:{
  "message": {shape: {kind: 'string'}}
}}}
]});


export function importedJobId(value: ImportedJob): string { return value.id; }
