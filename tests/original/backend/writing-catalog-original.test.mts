/** Both original writing_catalog.rs cases. Derived Default producer is intentionally an explicit API gate. */
import {expect, test} from 'vitest';
import * as c from '@research-assistant/workbench-backend-sdk/writing-catalog';
import {preparationScopeDefault} from '@research-assistant/workbench-backend-sdk/writing-catalog';
import * as project from '@research-assistant/workbench-backend-sdk/writing-project';
import {fromValue, toValue, object} from './fixture.mts';
test('catalog_preparation_preserves_original_scope_and_public_result', () => {
  expect(preparationScopeDefault()).toBe('live'); expect(c.PreparationScopeSerde.decode(Buffer.from('"archived"'))).toBe('archived'); expect(() => c.PreparationScopeSerde.decode(Buffer.from('"trash"'))).toThrow(); const result: c.Preparation = {processedCount: 8n, pendingCount: 3n, errorCount: 1n}; expect(toValue(c.PreparationSerde, result)).toEqual({processedCount: 8n, pendingCount: 3n, errorCount: 1n}); expect(fromValue(c.PreparationSerde, {processedCount: 8n, pendingCount: 3n, errorCount: 1n, oldExtra: true})).toEqual(result);
});
test('catalog_wire_keeps_raw_read_input_exact_echo_and_required_nullable_analysis', () => {
  const item: c.ItemInput = {file: {manuscriptId: ' raw ', path: 'notes/思路.ranote', hash: 'legacy-hash'}, read: {kind: 'read', content: '原文\r\n', hash: 'read-hash'}, noteTitle: '思路'}, input: project.Input = {kind: 'catalogPreparation', input: {phase: 'prepareItem', item: structuredClone(item)}}; expect(project.inputOperation(input)).toBe('catalogPreparation'); expect(fromValue(project.InputSerde, toValue(project.InputSerde, input))).toEqual(input);
  const preparation: c.ItemPreparation = {input: item, note: null}, output: project.Output = {input: structuredClone(input), decision: {kind: 'catalogPreparation', decision: {phase: 'prepareItem', preparation: structuredClone(preparation)}}}; expect(fromValue(project.OutputSerde, toValue(project.OutputSerde, output))).toEqual(output);
  const finish: c.CatalogInput = {phase: 'finishItem', preparation, analysis: null}, json = object(toValue(c.CatalogInputSerde, finish)); expect(json.analysis).toBeNull(); delete json.analysis; expect(() => fromValue(c.CatalogInputSerde, json)).toThrow(); const extra = object(toValue(c.CatalogInputSerde, finish)); extra.sql = 'untrusted'; expect(() => fromValue(c.CatalogInputSerde, extra)).toThrow(); const invalid = object(toValue(project.InputSerde, input)); object(object(object(invalid.input).item).file).directory = '/private'; expect(() => fromValue(project.InputSerde, invalid)).toThrow(); expect(() => fromValue(c.ItemEffectSerde, {kind: 'externalChange', execute: true})).toThrow();
});
