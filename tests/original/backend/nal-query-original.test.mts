/** Original nal_query/tests.rs complete five cases, definition and row helpers. */
import {expect, test} from 'vitest';
import * as q from '@research-assistant/workbench-backend-sdk/nal-query';
import {defineSerde} from '@research-assistant/workbench-backend-sdk/serde';
import {encodeCanonicalJsonValue, type JsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';
import {fromValue, toValue, object, array, text, errorMessage, decodeJsonValue} from './fixture.mts';
function definition(): JsonValue {return {id: 'q', name: '查询', conditions: [{subject: {kind: 'variable', name: 'x'}, predicate: {kind: 'concept', id: 'domain'}}]};}
function row(): q.StoredRow {return {revision: 7n, definitionsJson: ` [ ${text(encodeCanonicalJsonValue(definition()))} ] `, cacheJson: ' {"version":1,"opaque":[false,null]} ', legacyImported: true};}
test('original_json_defaults_optional_fields_and_flat_stored_shape_are_preserved', () => {
  const content = fromValue(q.ContentSerde, {definitions: [definition()], legacyImported: false}), expected = {definitions: [{id: 'q', name: '查询', conditions: [{copula: 'inheritance', subject: {kind: 'variable', name: 'x'}, predicate: {kind: 'concept', id: 'domain'}}]}], cache: null, legacyImported: false}; expect(toValue(q.ContentSerde, content)).toEqual(expected);
  const stored = {revision: -1n, content}, flat = {...expected, revision: -1n}; expect(toValue(q.StoredSerde, stored)).toEqual(flat); expect(fromValue(q.StoredSerde, flat)).toEqual(stored); const statement = fromValue(q.PatternSerde, {kind: 'statement', subject: {kind: 'paper', id: 'p'}, predicate: {kind: 'concept', id: 'c'}}); expect(object(toValue(q.PatternSerde, statement)).copula).toBe('inheritance');
});
test('original_strict_shapes_reject_unknown_fields_null_copula_and_invalid_groups', () => {
  const base = {definitions: [definition()], cache: null, legacyImported: true};
  for (const location of ['content', 'definition', 'condition', 'pattern']) {const value = object(structuredClone(base)), def = object(array(value.definitions)[0]), condition = object(array(def.conditions)[0]); const target = location === 'content' ? value : location === 'definition' ? def : location === 'condition' ? condition : object(condition.subject); target.unexpected = true; expect(() => fromValue(q.ContentSerde, value), location).toThrow();}
  let invalid = object(structuredClone(base)); object(array(object(array(invalid.definitions)[0]).conditions)[0]).copula = null; expect(() => fromValue(q.ContentSerde, invalid)).toThrow(); invalid = object(structuredClone(base)); array(object(array(invalid.definitions)[0]).conditions)[0] = {kind: 'group', connector: 'product', children: []}; expect(() => fromValue(q.ContentSerde, invalid)).toThrow();
});
test('row_codec_preserves_signed_revisions_opaque_cache_and_no_semantic_validation', () => {
  for (const revision of [-9223372036854775808n, 9223372036854775807n]) {const raw = {...row(), revision, definitionsJson: '[{"id":"","name":"","conditions":[]}]'}, stored = q.storedRowDecode(raw); expect(stored.revision).toBe(revision); expect(stored.content.definitions[0].id).toBe(''); expect(stored.content.cache).not.toBeNull(); if (stored.content.cache === null) throw new Error('original opaque cache missing'); expect(object(stored.content.cache.some).version).toBe(1n);}
  let raw: q.StoredRow = {...row(), cacheJson: 'null'}; expect(q.storedRowDecode(raw).content.cache).toEqual({some: null}); raw = {...row(), cacheJson: null}; expect(q.storedRowDecode(raw).content.cache).toBeNull();
});
test('row_codec_reports_definitions_before_cache_and_rejects_structural_errors', () => {
  const definitions = defineSerde<readonly q.Definition[]>({kind: 'array', item: q.DefinitionSerde.shape}); let raw = {...row(), definitionsJson: 'not-json', cacheJson: '['}; const expectedDefinitions = errorMessage(() => definitions.decode(Buffer.from('not-json'))); expect(errorMessage(() => q.storedRowDecode({...raw}))).toBe(expectedDefinitions); raw = {...raw, definitionsJson: '[]'}; const expectedCache = errorMessage(() => decodeJsonValue(Buffer.from('['))); expect(errorMessage(() => q.storedRowDecode(raw))).toBe(expectedCache);
});
test('finite_outcomes_and_raw_row_transport_have_strict_shapes', () => {
  const outcome: q.ProjectionOutcome = {status: 'success', row: row()}, encoded = object(toValue(q.ProjectionOutcomeSerde, outcome)); expect(encoded.status).toBe('success'); expect(object(encoded.row).definitionsJson).toBe(row().definitionsJson); expect(Object.hasOwn(object(encoded.row), 'definitions')).toBe(false); expect(fromValue(q.ProjectionOutcomeSerde, structuredClone(encoded))).toEqual(outcome); encoded.unexpected = false; expect(() => fromValue(q.ProjectionOutcomeSerde, encoded)).toThrow();
  const plan: q.PrepareOutcome = {status: 'planned', plan: {definitionsJson: '[]', cacheJson: null, legacyImported: false}}, planWire = object(toValue(q.PrepareOutcomeSerde, plan)); expect(fromValue(q.PrepareOutcomeSerde, structuredClone(planWire))).toEqual(plan); object(planWire.plan).revision = 1n; expect(() => fromValue(q.PrepareOutcomeSerde, planWire)).toThrow();
  for (const kind of ['tooLarge', 'invalidDefinition', 'invalidHierarchy', 'missingParent', 'invalidOutputVariables', 'invalidStructure'] as const) {const reason: q.Rejection = {kind}, wire = object(toValue(q.RejectionSerde, reason)); expect(fromValue(q.RejectionSerde, structuredClone(wire))).toEqual(reason); wire.message = 'not part of the codec'; expect(() => fromValue(q.RejectionSerde, wire)).toThrow();}
});
