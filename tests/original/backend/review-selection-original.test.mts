/** All original review_selection/tests.rs three cases and input helper. */
import {expect, test} from 'vitest';
import * as s from '@research-assistant/workbench-backend-sdk/review-selection';
import {CatalogInputSerde, CatalogOutputSerde, catalogInputOperation, catalogOutputOperation, type CatalogInput, type CatalogOutput} from '@research-assistant/workbench-backend-sdk/catalog';
import type {JsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';
import {fromValue, toValue, object} from './fixture.mts';
function input(): s.UnreviewedSelectionInputV1 {return {resourceId: ' raw\0资源 ', resourceRevision: -9223372036854775808n, pendingFieldIds: ['乙', ' 甲 ', '乙', ''], protectedFieldIds: [' 甲 ', ' 甲 '], reviewedFieldIds: ['\0', '乙']};}
test('catalog_selection_preserves_original_lists_and_exact_binding_fields', () => {
  const original = input(), wire: CatalogInput = {kind: 'selectUnreviewedFields', input: structuredClone(original)}, value = toValue(CatalogInputSerde, wire); expect(value).toEqual({kind: 'selectUnreviewedFields', input: {resourceId: ' raw\0资源 ', resourceRevision: -9223372036854775808n, pendingFieldIds: ['乙', ' 甲 ', '乙', ''], protectedFieldIds: [' 甲 ', ' 甲 '], reviewedFieldIds: ['\0', '乙']}}); expect(fromValue(CatalogInputSerde, value)).toEqual(wire); expect(catalogInputOperation(wire)).toBe('selectUnreviewedFields');
  const unvalidated = {...original, resourceId: '', resourceRevision: 9223372036854775807n}; expect(fromValue(s.UnreviewedSelectionInputV1Serde, toValue(s.UnreviewedSelectionInputV1Serde, unvalidated))).toEqual(unvalidated);
});
test('selection_contract_rejects_missing_extra_and_wrongly_typed_authority', () => {
  const original = object(toValue(s.UnreviewedSelectionInputV1Serde, input())); for (const field of ['resourceId', 'resourceRevision', 'pendingFieldIds', 'protectedFieldIds', 'reviewedFieldIds']) {const bad = structuredClone(original); delete bad[field]; expect(() => fromValue(s.UnreviewedSelectionInputV1Serde, bad)).toThrow(); expect(() => fromValue(s.UnreviewedSelectionInputV1Serde, {...original, [field]: null})).toThrow();}
  for (const [field, value] of [['sql', 'private'], ['pendingFieldIds', ['ok', 1n]], ['resourceRevision', 1.5]] satisfies [string, JsonValue][]) expect(() => fromValue(s.UnreviewedSelectionInputV1Serde, {...structuredClone(original), [field]: value})).toThrow(); expect(() => fromValue(CatalogInputSerde, {kind: 'selectUnreviewedFields', input: original, writer: true})).toThrow();
});
test('result_has_only_bound_input_and_selected_ids', () => {
  const wire: CatalogOutput = {kind: 'unreviewedFields', selection: {input: input(), selectedFieldIds: ['', '']}}, value = object(toValue(CatalogOutputSerde, wire)); expect(value.kind).toBe('unreviewedFields'); expect(object(value.selection).selectedFieldIds).toEqual(['', '']); expect(fromValue(CatalogOutputSerde, structuredClone(value))).toEqual(wire); expect(catalogOutputOperation(wire)).toBe('selectUnreviewedFields'); const bad = structuredClone(value); object(bad.selection).revision = 2n; expect(() => fromValue(CatalogOutputSerde, bad)).toThrow(); expect(() => fromValue(CatalogOutputSerde, {...value, selectedFieldIds: []})).toThrow();
});
