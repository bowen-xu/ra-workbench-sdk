/** Migrated from packages/workbench-native-sdk/src/pdf_import.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";
import {type CatalogDraft, CatalogDraftSerde} from "./catalog-save.js";

export const CAPABILITY_ID = "literature.pdf-import";

export const CAPABILITY_VERSION = 1;

export interface PdfImportCandidate {
  readonly "path": string;
  readonly "draft": CatalogDraft;
}

export const PdfImportCandidateSerde: Serde<PdfImportCandidate> = defineSerde<PdfImportCandidate>({kind:'struct',denyUnknown:false,fields:{
  "path": {shape: {kind: 'string'}},
  "draft": {shape: {kind: 'ref', resolve: () => CatalogDraftSerde.shape}}
}});

export interface PreparedPdfImportEntryV1 {
  readonly "candidate": PdfImportCandidate;
  readonly "inputLabel": string;
  readonly "rawInput": string;
}

export const PreparedPdfImportEntryV1Serde: Serde<PreparedPdfImportEntryV1> = defineSerde<PreparedPdfImportEntryV1>({kind:'struct',denyUnknown:true,fields:{
  "candidate": {shape: {kind: 'ref', resolve: () => PdfImportCandidateSerde.shape}},
  "inputLabel": {shape: {kind: 'string'}},
  "rawInput": {shape: {kind: 'string'}}
}});

export type PdfImportRejectionV1 =
  "noFilesSelected";

export const PdfImportRejectionV1Serde: Serde<PdfImportRejectionV1> = defineSerde<PdfImportRejectionV1>({kind:'stringEnum',shape:{kind:'enum',variants:[
{name:"noFilesSelected",shape:{kind:'unit'},unit:true}
]}});

export type PdfImportHeaderPreparationV1 =
  {readonly "status": "ready"; readonly "entries": readonly (PreparedPdfImportEntryV1)[]}
  | {readonly "status": "rejected"; readonly "candidates": readonly (PdfImportCandidate)[]; readonly "reason": PdfImportRejectionV1};

export const PdfImportHeaderPreparationV1Serde: Serde<PdfImportHeaderPreparationV1> = defineSerde<PdfImportHeaderPreparationV1>({kind:'enum',tag:"status",variants:[
{name:"ready",shape:{kind:'struct',denyUnknown:true,fields:{
  "entries": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => PreparedPdfImportEntryV1Serde.shape}}}
}}},
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "candidates": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => PdfImportCandidateSerde.shape}}},
  "reason": {shape: {kind: 'ref', resolve: () => PdfImportRejectionV1Serde.shape}}
}}}
]});

export interface DecodedPdfImportCandidateV1 {
  readonly "rawInput": string;
  readonly "candidate": PdfImportCandidate;
}

export const DecodedPdfImportCandidateV1Serde: Serde<DecodedPdfImportCandidateV1> = defineSerde<DecodedPdfImportCandidateV1>({kind:'struct',denyUnknown:true,fields:{
  "rawInput": {shape: {kind: 'string'}},
  "candidate": {shape: {kind: 'ref', resolve: () => PdfImportCandidateSerde.shape}}
}});


/** Original PdfImportRejectionV1 fixed safe diagnostics. */
export function pdfImportRejectionCode(_value:PdfImportRejectionV1):string{return 'invalid_input';}
export function pdfImportRejectionDetail(_value:PdfImportRejectionV1):string{return '没有选择 PDF 文件';}
export function pdfImportRejectionMessage(_value:PdfImportRejectionV1):string{return '不是有效的 PDF 文件：没有选择 PDF 文件';}
