/** Original editable_template/tests.rs complete three cases and input helper. */
import {expect, test} from 'vitest';
import * as e from '@research-assistant/workbench-backend-sdk/editable-template';
import {CatalogInputSerde, CatalogOutputSerde, catalogInputOperation, catalogOutputOperation, type CatalogInput, type CatalogOutput} from '@research-assistant/workbench-backend-sdk/catalog';
import {fromValue, toValue, object} from './fixture.mts';
function input(): e.EditableTemplateInputV1 {return {candidateJson: ' {"name":" 原模板 ","schemaVersion":1.0} \n'};}
test('catalog_input_preserves_the_exact_json_string_without_domain_coercion', () => {
  const original = input(), wire: CatalogInput = {kind: 'validateEditableTemplate', input: {...original}}, value = toValue(CatalogInputSerde, wire); expect(value).toEqual({kind: 'validateEditableTemplate', input: {candidateJson: original.candidateJson}}); expect(fromValue(CatalogInputSerde, value)).toEqual(wire); expect(catalogInputOperation(wire)).toBe('validateEditableTemplate'); expect(original).not.toEqual({candidateJson: original.candidateJson.trim()}); expect(() => fromValue(e.EditableTemplateInputV1Serde, {candidateJson: '{invalid'})).not.toThrow();
});
test('template_input_rejects_inline_bodies_extra_authority_and_wrong_field_types', () => {
  for (const bad of [{}, {candidateJson: null}, {candidateJson: {}}, {candidateJson: '{}', target: 'overview'}, {candidateJson: '{}', evidence: []}, {candidateJson: '{}', sql: 'private'}]) expect(() => fromValue(e.EditableTemplateInputV1Serde, bad)).toThrow(); expect(() => fromValue(CatalogInputSerde, {kind: 'validateEditableTemplate', input: {candidateJson: '{}'}, writer: true})).toThrow();
});
test('both_decisions_are_closed_and_keep_the_full_actual_input_binding', () => {
  for (const bad of [{status: 'validated'}, {status: 'validated', canonicalJson: {}}, {status: 'rejected', message: null}]) expect(() => fromValue(e.EditableTemplateDecisionV1Serde, bad)).toThrow();
  for (const decision of [{status: 'validated', canonicalJson: '{"name":" 原模板 "}'}, {status: 'rejected', message: 'fields[2].title无效'}] satisfies e.EditableTemplateDecisionV1[]) {const wire: CatalogOutput = {kind: 'editableTemplate', outcome: {input: input(), decision}}, value = object(toValue(CatalogOutputSerde, wire)); expect(value.kind).toBe('editableTemplate'); expect(object(value.outcome).input).toEqual({candidateJson: input().candidateJson}); expect(fromValue(CatalogOutputSerde, structuredClone(value))).toEqual(wire); expect(catalogOutputOperation(wire)).toBe('validateEditableTemplate'); const bad = structuredClone(value); object(object(bad.outcome).decision).writer = true; expect(() => fromValue(CatalogOutputSerde, bad)).toThrow(); object(object(value.outcome).decision).status = 'unknown'; expect(() => fromValue(CatalogOutputSerde, value)).toThrow();}
});
