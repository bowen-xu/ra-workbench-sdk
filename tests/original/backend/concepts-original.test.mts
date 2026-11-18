/** All four original concepts/tests.rs cases and draft helper. */
import {expect, test} from 'vitest';
import * as c from '@research-assistant/workbench-backend-sdk/concepts';
import {CatalogInputSerde, CatalogOutputSerde, catalogInputOperation, catalogOutputOperation, type CatalogInput, type CatalogOutput} from '@research-assistant/workbench-backend-sdk/catalog';
import {fromValue, toValue, object, text, errorMessage} from './fixture.mts';
function draft(): c.ConceptDraft {return fromValue(c.ConceptDraftSerde, {preferredTerm: '词', label: '词`语境', explanation: '', disambiguation: '', domain: '', tradition: '', period: ''});}
test('original_draft_codec_keeps_nullable_fields_order_unknowns_and_i64', () => {
  const value = object(toValue(c.ConceptDraftSerde, draft())); value.future = true; value.expectedRevision = -9223372036854775808n; const decoded = fromValue(c.ConceptDraftSerde, value); expect(decoded.expectedRevision).toBe(-9223372036854775808n);
  expect(text(c.ConceptDraftSerde.encode(draft()))).toBe('{"id":null,"preferredTerm":"词","language":null,"label":"词`语境","explanation":"","disambiguation":"","domain":"","tradition":"","period":"","expectedRevision":null,"changeReason":null}'); expect(errorMessage(() => c.ConceptDraftSerde.decode(Buffer.from('1')))).toBe('invalid type: integer `1`, expected struct ConceptDraft at line 1 column 1'); expect(() => fromValue(c.ConceptDraftSerde, {preferredTerm: 'x', label: 'x'})).toThrow();
});
test('original_details_diagnostic_and_null_are_unchanged', () => {
  const decoded = fromValue(c.NewConceptDetailsSerde, {label: 'a', explanation: '', disambiguation: '', domain: '', tradition: '', period: '', future: true}); expect(decoded.changeReason).toBeNull(); expect(errorMessage(() => c.NewConceptDetailsSerde.decode(Buffer.from('false')))).toBe('invalid type: boolean `false`, expected struct NewConceptDetails at line 1 column 5');
});
test('finite_catalog_wire_has_exact_shape_and_no_authority_fields', () => {
  const input: CatalogInput = {kind: 'prepareResearchConcept', input: {kind: 'search', query: ' A_% '}}, value = {kind: 'prepareResearchConcept', input: {kind: 'search', query: ' A_% '}}; expect(toValue(CatalogInputSerde, input)).toEqual(value); expect(catalogInputOperation(input)).toBe('prepareResearchConcept'); expect(fromValue(CatalogInputSerde, value)).toEqual(input);
  const bad = object(structuredClone(value)); object(bad.input).sql = 'select'; expect(() => fromValue(CatalogInputSerde, bad)).toThrow(); const output: CatalogOutput = {kind: 'researchConceptPreparation', outcome: {status: 'rejected', input: {kind: 'save', draft: draft()}, reason: 'invalidNameLength'}}; expect(catalogOutputOperation(output)).toBe('prepareResearchConcept'); expect(fromValue(CatalogOutputSerde, toValue(CatalogOutputSerde, output))).toEqual(output);
  const ready = {status: 'ready', plan: {kind: 'save', draft: toValue(c.ConceptDraftSerde, draft()), details: {label: '词`语境', explanation: '', disambiguation: '', domain: '', tradition: '', period: '', changeReason: null}, term: {text: '词', normalizedText: '词', language: '', rejection: null}, rules: {provenanceKind: 'human_original', editorKind: 'human', initialRevision: 1n, termObjectKind: 'term', conceptObjectKind: 'concept', termReason: 'manual_create', conceptReason: 'manual_create', newExpectedRejection: null}}}; expect(toValue(c.ConceptPreparationV1Serde, fromValue(c.ConceptPreparationV1Serde, ready))).toEqual(ready);
});
test('closed_rejections_require_strings_and_keep_original_messages', () => {
  for (const value of ['unknown', {emptyTerm: null}, 1n]) expect(() => fromValue(c.ConceptRejectionV1Serde, value)).toThrow(); expect(c.conceptRejectionV1Message('newExpectedRevision')).toBe('新建概念不能指定 expectedRevision'); expect(c.conceptRejectionV1Message('mergedIdentity')).toBe('旧概念 ID 已合并；请编辑当前保留节点或先拆回');
});
