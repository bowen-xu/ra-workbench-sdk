/** All seven original duplicate_review/tests.rs cases with original IEEE754 bit patterns. */
import {expect, test} from 'vitest';
import * as d from '@research-assistant/workbench-backend-sdk/duplicate-review';
import {validateDataValue} from '@research-assistant/workbench-backend-sdk/data';
import {CatalogInputSerde, CatalogOutputSerde, catalogInputOperation, catalogOutputOperation, type CatalogInput, type CatalogOutput, type CatalogOperation} from '@research-assistant/workbench-backend-sdk/catalog';
import {fromValue, toValue, roundtrip, object, text, errorMessage} from './fixture.mts';
function f64(bits: bigint): number {const view = new DataView(new ArrayBuffer(8)); view.setBigUint64(0, bits, false); return view.getFloat64(0, false);}
function bits(value: number): bigint {const view = new DataView(new ArrayBuffer(8)); view.setFloat64(0, value, false); return view.getBigUint64(0, false);}
function candidate(value: bigint): d.DuplicateCandidateBitsV1 {return {id: ' raw\0候选 ', leftItemId: 'left', leftTitle: ' Left ', rightItemId: 'right', rightTitle: '右侧', reason: ' raw reason ', confidenceBits: d.F64BitsV1.fromF64(f64(value))};}
function request(): d.DuplicateDecisionRequestV1 {return {candidateId: ' raw id ', decision: 'dismiss'};}
test('private_bits_preserve_every_ieee_class_without_decimal_roundtrip', () => {
  for (const raw of [0n, 0x8000000000000000n, 0x3fe70a3d70a3d70an, 0x3ff0000000000000n, 1n, 0x7ff0000000000000n, 0xfff0000000000000n, 0x7ff8000000000001n]) {const value = candidate(raw), decoded = roundtrip(d.DuplicateCandidateBitsV1Serde, value); expect(decoded).toEqual(value); expect(bits(d.duplicateCandidateBitsIntoPublic(decoded).confidence)).toBe(raw); expect(decoded.confidenceBits.asString()).toBe(raw.toString(16).padStart(16, '0')); expect(d.duplicateCandidateBitsToRow(decoded)[6]).toEqual({kind: 'text', value: raw.toString(16).padStart(16, '0')});}
  expect(d.F64BitsV1.fromF64(0.72).asString()).toBe('3fe70a3d70a3d70a'); expect(() => validateDataValue({kind: 'real', value: Infinity})).toThrow();
});
test('bits_codec_rejects_numeric_uppercase_short_and_extra_representations', () => {
  for (const value of [1n, null, '0', '00000000000000000', '3FE70A3D70A3D70A', 'private-bits-xxx', {bits: '0000000000000000'}]) expect(errorMessage(() => fromValue(d.F64BitsV1Serde, value)).includes('private-bits')).toBe(false);
});
test('public_candidate_keeps_original_fields_number_order_and_nonfinite_null', () => {
  const original = {...d.duplicateCandidateBitsIntoPublic(candidate(bits(0.72))), id: 'candidate'}; expect(text(d.DuplicateCandidateSerde.encode(original))).toBe('{"id":"candidate","leftItemId":"left","leftTitle":" Left ","rightItemId":"right","rightTitle":"右侧","reason":" raw reason ","confidence":0.72}'); const value = {...original, confidence: Infinity}; expect(text(d.DuplicateCandidateSerde.encode(value)).endsWith('"confidence":null}')).toBe(true);
});
test('original_merge_history_shape_and_mechanical_row_encoding_keep_raw_fields', () => {
  const value: d.MergeOperation = {id: 'operation', survivorItemId: 'survivor', survivorTitle: ' Raw ', mergedItemId: 'merged', mergedTitle: '原始', state: 'applied', createdAt: ' raw time '}; expect(text(d.MergeOperationSerde.encode(value))).toBe('{"id":"operation","survivorItemId":"survivor","survivorTitle":" Raw ","mergedItemId":"merged","mergedTitle":"原始","state":"applied","createdAt":" raw time "}'); expect(d.mergeOperationToRow(value)).toEqual(['operation', 'survivor', ' Raw ', 'merged', '原始', 'applied', ' raw time '].map(value => ({kind: 'text', value})));
});
test('four_closed_catalog_calls_round_trip_and_keep_their_exact_operation', () => {
  const rows = {rows: [d.duplicateCandidateBitsToRow(candidate(bits(0.72)))]}, calls: readonly (readonly [CatalogInput, CatalogOutput, CatalogOperation])[] = [[{kind: 'projectDuplicateCandidates', rows}, {kind: 'duplicateCandidates', items: [candidate(bits(0.72))]}, 'projectDuplicateCandidates'], [{kind: 'projectMergeOperations', rows: {rows: []}}, {kind: 'mergeOperations', items: []}, 'projectMergeOperations'], [{kind: 'prepareDuplicateDecision', request: request()}, {kind: 'duplicateDecisionPreparation', outcome: {kind: 'ready', request: request()}}, 'prepareDuplicateDecision'], [{kind: 'finishDuplicateDecision', input: {request: request(), affectedRows: 18446744073709551615n}}, {kind: 'duplicateDecisionCompletion', outcome: {kind: 'applied'}}, 'finishDuplicateDecision']];
  for (const [input, output, operation] of calls) {expect(catalogInputOperation(input)).toBe(operation); expect(catalogOutputOperation(output)).toBe(operation); expect(roundtrip(CatalogInputSerde, input)).toEqual(input); expect(roundtrip(CatalogOutputSerde, output)).toEqual(output);}
});
test('sdk_describes_raw_requests_and_never_validates_duplicate_policy', () => {
  const raw = {kind: 'prepareDuplicateDecision', request: {candidateId: ' raw ', decision: ' DISMISS '}}, parsed = fromValue(CatalogInputSerde, structuredClone(raw)); expect(toValue(CatalogInputSerde, parsed)).toEqual(raw); const rejected: d.DuplicateRejectionV1 = {code: 'invalid_input', message: '不支持的文献类型： DISMISS '}; expect(toValue(d.DuplicateRejectionV1Serde, rejected)).toEqual({code: 'invalid_input', message: '不支持的文献类型： DISMISS '}); expect(d.duplicateRejectionCodeV1AsStr(rejected.code)).toBe('invalid_input'); expect(d.duplicateRejectionCodeV1AsStr('not_found')).toBe('not_found');
});
test('new_call_shapes_reject_extra_authority_wrong_types_and_applied_payloads', () => {
  for (const value of [{kind: 'prepareDuplicateDecision', request: {candidateId: 'id', decision: 'dismiss', sql: 'PRIVATE_SQL'}}, {kind: 'prepareDuplicateDecision', request: {candidateId: 7n, decision: 'dismiss'}}, {kind: 'finishDuplicateDecision', input: {request: {candidateId: 'id', decision: 'dismiss'}, affectedRows: -1n}}, {kind: 'finishDuplicateDecision', input: {request: {candidateId: 'id', decision: 'dismiss'}, affectedRows: 0n, transaction: {}}}, {kind: 'projectMergeOperations', rows: {rows: []}, store: {}}]) expect(() => fromValue(CatalogInputSerde, value)).toThrow(); expect(() => fromValue(CatalogOutputSerde, {kind: 'duplicateDecisionCompletion', outcome: {kind: 'applied', sql: 'PRIVATE_SQL'}})).toThrow(); expect(() => fromValue(d.DuplicateCandidateBitsV1Serde, {id: 'id', leftItemId: 'a', leftTitle: 'a', rightItemId: 'b', rightTitle: 'b', reason: 'doi', confidence: 0.72})).toThrow();
});
