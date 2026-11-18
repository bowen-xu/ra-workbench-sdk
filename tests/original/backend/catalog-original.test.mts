/** Complete original catalog/tests.rs five cases. */
import {expect, test} from 'vitest';
import {CatalogInputSerde, CatalogOutputSerde, CatalogCreatorSerde, catalogInputOperation, catalogOutputOperation, type CatalogInput, type CatalogOutput, type CatalogOperation} from '@research-assistant/workbench-backend-sdk/catalog';
import type {JsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';
import {fromValue, toValue, roundtrip, text} from './fixture.mts';
test('closed_calls_round_trip_and_report_their_operation', () => {
  const calls: readonly (readonly [JsonValue, JsonValue, CatalogOperation])[] = [[{kind: 'plan', request: {kind: 'list', query: null}}, {kind: 'plan', plan: {kind: 'all'}}, 'plan'], [{kind: 'select', selection: {primary: {rows: []}, year: null}}, {kind: 'selection', ids: []}, 'select'], [{kind: 'project', input: {request: {kind: 'get', id: ' raw '}, items: []}}, {kind: 'projection', outcome: {kind: 'notFound'}}, 'project']];
  for (const [input, output, operation] of calls) {const parsedInput = fromValue(CatalogInputSerde, input); expect(catalogInputOperation(parsedInput)).toBe(operation); expect(toValue(CatalogInputSerde, parsedInput)).toEqual(input); const parsedOutput = fromValue(CatalogOutputSerde, output); expect(catalogOutputOperation(parsedOutput)).toBe(operation); expect(toValue(CatalogOutputSerde, parsedOutput)).toEqual(output);}
});
test('new_wire_containers_reject_unknown_fields_and_wrong_shapes', () => {
  for (const input of [{kind: 'plan', request: {kind: 'list', query: null, sql: 'private'}}, {kind: 'select', selection: {primary: {rows: []}, year: null, connection: {}}}, {kind: 'project', input: {request: {kind: 'get', id: 1n}, items: []}}, {kind: 'project', input: {request: {kind: 'get', id: 'id'}, items: [{main: {rows: []}, related: null, store: {}}]}}, {kind: 'plan', request: {kind: 'get', id: 'id'}, method: 'other'}]) expect(() => fromValue(CatalogInputSerde, input)).toThrow();
  expect(() => fromValue(CatalogOutputSerde, {kind: 'projection', outcome: {kind: 'notFound', items: []}})).toThrow();
});
test('creator_defaults_and_legacy_input_tolerance_remain_unchanged', () => {
  const creator = fromValue(CatalogCreatorSerde, {familyName: ' Raw ', givenName: 'Name', legacyExtra: true}); expect(creator.literalName).toBe(''); expect(creator.role).toBe('author'); expect(text(CatalogCreatorSerde.encode(creator))).toBe('{"familyName":" Raw ","givenName":"Name","literalName":"","role":"author"}');
});
test('nal_query_calls_keep_the_ast_inside_the_original_json_codec', () => {
  const row = {revision: -7n, definitionsJson: ' [] ', cacheJson: '{"legacy":true}', legacyImported: false}, input: CatalogInput = {kind: 'readNalQueries', row: {...row}};
  expect(roundtrip(CatalogInputSerde, input)).toEqual(input); expect(catalogInputOperation(input)).toBe('readNalQueries'); const output: CatalogOutput = {kind: 'nalQueries', outcome: {status: 'success', row}}; expect(catalogOutputOperation(output)).toBe(catalogInputOperation(input)); expect(fromValue(CatalogOutputSerde, toValue(CatalogOutputSerde, output))).toEqual(output);
  const value = {kind: 'prepareNalQuerySave', content: {definitionsJson: '[]', cacheJson: 'null', legacyImported: true}}, parsed = fromValue(CatalogInputSerde, value); expect(catalogInputOperation(parsed)).toBe('prepareNalQuerySave'); expect(toValue(CatalogInputSerde, parsed)).toEqual(value);
});
test('nal_query_wire_rejects_extra_authority_and_altered_field_types', () => {
  for (const value of [{kind: 'prepareNalQuerySave', content: {definitionsJson: '[]', cacheJson: null, legacyImported: true}, transaction: 'x'}, {kind: 'prepareNalQuerySave', content: {definitionsJson: [], cacheJson: null, legacyImported: true}}, {kind: 'readNalQueries', row: {revision: 0n, definitionsJson: '[]', cacheJson: null, legacyImported: false, sql: 'private'}}, {kind: 'readNalQueries', row: {revision: '0', definitionsJson: '[]', cacheJson: null, legacyImported: false}}]) expect(() => fromValue(CatalogInputSerde, value)).toThrow();
  expect(() => fromValue(CatalogOutputSerde, {kind: 'nalQueries', outcome: {status: 'rejected', reason: {kind: 'invalidStructure', fallback: true}}})).toThrow();
});
