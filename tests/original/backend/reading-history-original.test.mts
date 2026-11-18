/** Original reading_history.rs full seven-input/owned JSON result case. */
import {expect, test} from 'vitest';
import * as h from '@research-assistant/workbench-backend-sdk/reading-history';
import {PaperAiReadingMessageSerde} from '@research-assistant/workbench-backend-sdk/reading-history/contracts';
import {CatalogInputSerde, CatalogOutputSerde, catalogInputOperation, catalogOutputOperation, type CatalogInput, type CatalogOutput} from '@research-assistant/workbench-backend-sdk/catalog';
import {fromValue} from './fixture.mts';
test('finite_history_catalog_wire_rejects_unknown_fields_and_keeps_json_values', () => {
  const inputs: readonly h.ReadingHistoryInputV1[] = [{kind: 'list', rows: []}, {kind: 'session', summary: null, turns: []}, {kind: 'debugIdentity', turnId: ' Ω '}, {kind: 'debugRecord', row: {turnId: 'turn', rawRequestJson: 'null', rawResponseJson: '{"integer":18446744073709551615,"negativeZero":-0.0}'}}, {kind: 'archive', sessionId: 'old'}, {kind: 'bootstrapSources', statuses: []}, {kind: 'bootstrapHistory', workflow: null}];
  for (const input of inputs) {const wire: CatalogInput = {kind: 'projectReadingHistory', input: structuredClone(input)}, roundtrip = CatalogInputSerde.decode(CatalogInputSerde.encode(wire)); expect(catalogInputOperation(roundtrip)).toBe('projectReadingHistory'); if (roundtrip.kind !== 'projectReadingHistory') throw new Error('history input'); expect(roundtrip.input).toEqual(input);}
  const value = {integer: 18446744073709551615n, negativeZero: -0.0, text: 'Ω'}, result: CatalogOutput = {kind: 'readingHistory', input: {kind: 'debugRecord', row: null}, decision: {kind: 'debugRecord', data: {turnId: 'turn', rawRequest: {some: null}, rawResponse: {some: value}}}}, bytes = CatalogOutputSerde.encode(result), decoded = CatalogOutputSerde.decode(bytes); expect(catalogOutputOperation(decoded)).toBe('projectReadingHistory'); expect(Buffer.from(CatalogOutputSerde.encode(decoded))).toEqual(Buffer.from(bytes));
  expect(() => fromValue(h.ReadingHistoryRequestV1Serde, {kind: 'archive', sessionId: 'id', sql: 'delete'})).toThrow(); expect(() => fromValue(PaperAiReadingMessageSerde, {id: 'id', role: 'user', content: 'text', unknown: 1n})).toThrow();
});
