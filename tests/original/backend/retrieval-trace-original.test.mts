/** Original retrieval_trace.rs two cases, full nullable states and rejection matrix. */
import {expect, test} from 'vitest';
import {RetrievalTraceRowSerde, type RetrievalTraceRow} from '@research-assistant/workbench-backend-sdk/retrieval-trace';
import type {JsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';
import {fromValue, toValue} from './fixture.mts';
test('trace_row_codec_keeps_the_exact_six_camel_case_fields_and_raw_bytes', () => {
  for (const paperId of [null, ' raw-paper ', '']) {const row: RetrievalTraceRow = {paperId, querySha256: 'OriginalHASH', status: 'original-status', contextText: ' \t[CN-S1] 原文\n', contextSha256: 'OriginalContextHASH', expired: false}, wire = {paperId, querySha256: 'OriginalHASH', status: 'original-status', contextText: ' \t[CN-S1] 原文\n', contextSha256: 'OriginalContextHASH', expired: false}; expect(toValue(RetrievalTraceRowSerde, row)).toEqual(wire); expect(fromValue(RetrievalTraceRowSerde, wire)).toEqual(row);}
});
test('trace_row_codec_rejects_extra_authority_and_wrongly_typed_observations', () => {
  const original: Record<string, JsonValue> = {paperId: null, querySha256: 'q', status: 'previewed', contextText: 'context', contextSha256: 'c', expired: true}; for (const [field, value] of [['sql', 'select private_data'], ['transaction', 'no'], ['paperId', 42n], ['querySha256', null], ['contextText', null], ['expired', 1n], ['status', true]] satisfies [string, JsonValue][]) {const invalid = {...original, [field]: value}; expect(() => fromValue(RetrievalTraceRowSerde, invalid), field).toThrow();} const missing = {...original}; delete missing.expired; expect(() => fromValue(RetrievalTraceRowSerde, missing)).toThrow();
});
