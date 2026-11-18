/** Original structured_validation/tests.rs three complete cases and input helper. */
import {expect, test} from 'vitest';
import * as s from '@research-assistant/workbench-backend-sdk/structured-validation';
import {CatalogInputSerde, CatalogOutputSerde, catalogInputOperation, catalogOutputOperation, type CatalogInput, type CatalogOutput} from '@research-assistant/workbench-backend-sdk/catalog';
import {fromValue, toValue, object, array} from './fixture.mts';
function input(): s.StructuredValidationInputV1 {return {target: 'overview', candidateJson: ' {"kind":"paper_overview_unit_v1","raw":"原\\u0000字节"} \n', evidence: [{citationKey: ' raw\0id ', quoteExact: ' 一\n二 '}, {citationKey: ' raw\0id ', quoteExact: ' another quote '}]};}
test('catalog_keeps_json_string_and_ordered_duplicate_evidence_exact', () => {
  const original = input(), wire: CatalogInput = {kind: 'validateStructured', input: structuredClone(original)}, value = object(toValue(CatalogInputSerde, wire)); expect(value.kind).toBe('validateStructured'); expect(object(value.input).candidateJson).toBe(original.candidateJson); expect(object(array(object(value.input).evidence)[0]).quoteExact).toBe(' 一\n二 '); expect(fromValue(CatalogInputSerde, value)).toEqual(wire); expect(catalogInputOperation(wire)).toBe('validateStructured'); expect(s.structuredTargetV1ResourceKind('portrait')).toBe('portrait'); expect(s.structuredTargetV1ResourceKind('overview')).toBe('structuredReading');
});
test('wire_refuses_extra_authority_unknown_target_and_inline_candidate_body', () => {
  const value = object(toValue(s.StructuredValidationInputV1Serde, input())); for (const replacement of ['other', null, {kind: 'portrait'}]) {const bad = {...value, target: replacement}; expect(() => fromValue(s.StructuredValidationInputV1Serde, bad)).toThrow();}
  expect(() => fromValue(s.StructuredValidationInputV1Serde, {...value, candidateJson: {kind: 'paper_portrait_v1'}})).toThrow(); expect(() => fromValue(s.StructuredValidationInputV1Serde, {...value, sql: 'select private'})).toThrow(); const bad = structuredClone(value); object(array(bad.evidence)[0]).paperId = 'another scope'; expect(() => fromValue(s.StructuredValidationInputV1Serde, bad)).toThrow();
});
test('canonical_result_is_a_string_and_rejection_retains_original_typed_error', () => {
  const original = input(), outcomes: readonly s.StructuredValidationOutcomeV1[] = [{status: 'validated', input: structuredClone(original), canonicalJson: '{"normalized":true}'}, {status: 'rejected', input: structuredClone(original), error: {kind: 'invalidInput', detail: '原错误'}}, {status: 'rejected', input: structuredClone(original), error: {kind: 'validation', detail: {path: '$.claims[1].id', message: '原路径错误'}}}];
  for (const outcome of outcomes) {const wire: CatalogOutput = {kind: 'structuredValidation', outcome}, value = object(toValue(CatalogOutputSerde, wire)), result = object(value.outcome); expect(typeof object(result.input).candidateJson).toBe('string'); if (result.status === 'validated') expect(typeof result.canonicalJson).toBe('string'); expect(fromValue(CatalogOutputSerde, value)).toEqual(wire); expect(catalogOutputOperation(wire)).toBe('validateStructured');}
});
