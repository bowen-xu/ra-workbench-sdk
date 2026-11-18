/** Complete original reading_units/tests.rs three cases. */
import {expect, test} from 'vitest';
import * as u from '@research-assistant/workbench-backend-sdk/reading-units';
import {CatalogInputSerde, catalogInputOperation, type CatalogInput} from '@research-assistant/workbench-backend-sdk/catalog';
import {fromValue, toValue, object, errorMessage} from './fixture.mts';
test('original_draft_accepts_missing_optional_and_unknown_fields_but_keeps_strings', () => {
  const draft = fromValue(u.StructuredReadingUnitDraftSerde, {unitKind: 'unknown-kind', title: '', body: 'x', epistemicRole: 'unknown-role', oldExtra: true}); expect(draft.id === null && draft.anchorId === null && draft.expectedRevision === null).toBe(true); expect(draft.unitKind).toBe('unknown-kind'); const input: u.ReadingUnitRequestV1 = {kind: 'save', draft}; expect(fromValue(u.ReadingUnitRequestV1Serde, toValue(u.ReadingUnitRequestV1Serde, input))).toEqual(input);
});
test('original_return_omits_none_fields_and_preserves_full_template_shape', () => {
  const unit: u.StructuredReadingUnit = {templateField: null, id: 'u', projectId: null, projectTitle: null, paperId: 'p', paperTitle: 'Paper', unitKind: 'other', title: 'Title', body: 'Body', provenanceKind: 'ai_accepted_unchanged', epistemicRole: 'working_note', revision: 9223372036854775807n, evidenceCount: 2n, createdAt: 'created', updatedAt: 'updated'}, value = object(toValue(u.StructuredReadingUnitSerde, unit)); expect(Object.hasOwn(value, 'templateField') || Object.hasOwn(value, 'projectId')).toBe(false); expect(value.revision).toBe(9223372036854775807n); expect(fromValue(u.StructuredReadingUnitSerde, value)).toEqual(unit); expect(() => fromValue(u.ReadingUnitTemplateFieldSerde, {portraitCandidateId: 'p', fieldId: 'f', extra: 1n})).toThrow();
});
test('list_operation_roundtrips_original_filters_and_rejects_unknown_rejection_safely', () => {
  const input: u.ReadingUnitRequestV1 = {kind: 'list', projectId: ' ', paperId: null}, call: CatalogInput = {kind: 'prepareReadingUnit', input}; expect(catalogInputOperation(call)).toBe('prepareReadingUnit'); expect(fromValue(CatalogInputSerde, toValue(CatalogInputSerde, call))).toEqual(call); expect(errorMessage(() => u.ReadingUnitRejectionV1Serde.decode(Buffer.from('"private invalid value"'))).includes('private invalid value')).toBe(false);
});
