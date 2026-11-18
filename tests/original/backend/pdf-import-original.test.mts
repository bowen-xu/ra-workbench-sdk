/** Original pdf_import/tests.rs complete five cases and candidate helper. */
import {expect, test} from 'vitest';
import * as p from '@research-assistant/workbench-backend-sdk/pdf-import';
import {CatalogDraftSerde} from '@research-assistant/workbench-backend-sdk/catalog-save';
import {CatalogInputSerde, CatalogOutputSerde, catalogInputOperation, catalogOutputOperation, type CatalogInput, type CatalogOutput, type CatalogOperation} from '@research-assistant/workbench-backend-sdk/catalog';
import type {JsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';
import {fromValue, toValue, object, text, errorMessage} from './fixture.mts';
import {PDF_CANDIDATE_GOLDEN} from './duplicate-import-original-resources.mts';
function candidate(): p.PdfImportCandidate {return fromValue(p.PdfImportCandidateSerde, {path: 'relative/论文.pdf', draft: {id: 'original-id', itemType: 'document', title: '  Original  ', rawBibtex: 'unchanged\0bibtex', sourceKind: 'custom'}});}
test('original_candidate_keeps_field_order_defaults_null_and_unknown_tolerance', () => {
  const value = fromValue(p.PdfImportCandidateSerde, {path: 'sample.pdf', ignored: true, draft: {itemType: 'document', title: 'Title', ignored: 'future'}}); expect(value.path).toBe('sample.pdf'); expect(value.draft.id).toBeNull(); expect(value.draft.creators).toEqual([]); expect(value.draft.tags).toEqual([]); expect(text(p.PdfImportCandidateSerde.encode(value))).toBe(PDF_CANDIDATE_GOLDEN);
});
test('original_candidate_retains_rust_name_sequence_and_required_field_errors', () => {
  for (const [raw, expected] of [['7', 'invalid type: integer `7`, expected struct PdfImportCandidate at line 1 column 1'], ['[]', 'invalid length 0, expected struct PdfImportCandidate with 2 elements at line 1 column 2'], ['{"path":"sample.pdf"}', 'missing field `draft` at line 1 column 21']]) expect(errorMessage(() => p.PdfImportCandidateSerde.decode(Buffer.from(raw)))).toBe(expected);
  const value = candidate(), sequence = [value.path, toValue(CatalogDraftSerde, value.draft)]; expect(fromValue(p.PdfImportCandidateSerde, sequence)).toEqual(value);
});
test('both_catalog_calls_and_outputs_have_exact_operation_and_shape', () => {
  const value = candidate(), raw = text(p.PdfImportCandidateSerde.encode(value)), entry: p.PreparedPdfImportEntryV1 = {candidate: {...value}, inputLabel: value.path, rawInput: raw}, candidateWire = toValue(p.PdfImportCandidateSerde, value), entryWire = toValue(p.PreparedPdfImportEntryV1Serde, entry), calls: readonly (readonly [CatalogInput, CatalogOutput, CatalogOperation, JsonValue, JsonValue])[] = [[{kind: 'preparePdfImportHeader', candidates: [{...value}]}, {kind: 'pdfImportHeaderPreparation', outcome: {status: 'ready', entries: [{...entry}]}}, 'preparePdfImportHeader', {kind: 'preparePdfImportHeader', candidates: [structuredClone(candidateWire)]}, {kind: 'pdfImportHeaderPreparation', outcome: {status: 'ready', entries: [entryWire]}}], [{kind: 'decodePdfImportCandidate', rawInput: raw}, {kind: 'pdfImportCandidateDecoded', outcome: {rawInput: raw, candidate: {...value}}}, 'decodePdfImportCandidate', {kind: 'decodePdfImportCandidate', rawInput: raw}, {kind: 'pdfImportCandidateDecoded', outcome: {rawInput: raw, candidate: candidateWire}}]];
  for (const [input, output, operation, expectedInput, expectedOutput] of calls) {expect(catalogInputOperation(input)).toBe(operation); expect(catalogOutputOperation(output)).toBe(operation); expect(toValue(CatalogInputSerde, input)).toEqual(expectedInput); expect(toValue(CatalogOutputSerde, output)).toEqual(expectedOutput); expect(fromValue(CatalogInputSerde, expectedInput)).toEqual(input); expect(fromValue(CatalogOutputSerde, expectedOutput)).toEqual(output);}
});
test('new_containers_reject_unknown_authority_but_do_not_tighten_candidate_codec', () => {
  for (const value of [{kind: 'preparePdfImportHeader', candidates: [], sql: 'forbidden'}, {kind: 'decodePdfImportCandidate', rawInput: 'sample.pdf', path: 'forbidden'}]) expect(() => fromValue(CatalogInputSerde, value)).toThrow(); expect(() => fromValue(CatalogInputSerde, {kind: 'preparePdfImportHeader', candidates: [{path: 'sample.pdf', extra: true, draft: {itemType: 'document', title: 'A'}}]})).not.toThrow();
  for (const value of [{status: 'ready', entries: [], steps: []}, {status: 'rejected', candidates: [], reason: 'other'}, {status: 'rejected', candidates: [], reason: {noFilesSelected: null}}]) expect(() => fromValue(p.PdfImportHeaderPreparationV1Serde, value)).toThrow(); const value = object(toValue(p.DecodedPdfImportCandidateV1Serde, {rawInput: 'sample.pdf', candidate: candidate()})); value.sql = true; expect(() => fromValue(p.DecodedPdfImportCandidateV1Serde, value)).toThrow();
});
test('empty_rejection_preserves_original_command_code_and_message', () => {
  const value: p.PdfImportHeaderPreparationV1 = {status: 'rejected', candidates: [], reason: 'noFilesSelected'}, encoded = {status: 'rejected', candidates: [], reason: 'noFilesSelected'}; expect(toValue(p.PdfImportHeaderPreparationV1Serde, value)).toEqual(encoded); expect(fromValue(p.PdfImportHeaderPreparationV1Serde, encoded)).toEqual(value); expect(p.pdfImportRejectionCode('noFilesSelected')).toBe('invalid_input'); expect(p.pdfImportRejectionDetail('noFilesSelected')).toBe('没有选择 PDF 文件'); expect(p.pdfImportRejectionMessage('noFilesSelected')).toBe('不是有效的 PDF 文件：没有选择 PDF 文件');
});
