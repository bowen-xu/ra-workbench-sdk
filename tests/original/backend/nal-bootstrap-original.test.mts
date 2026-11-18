/** Original nal_bootstrap/tests.rs complete four cases. */
import {expect, test} from 'vitest';
import {SourceProbeSerde, ConceptCallKeyV1Serde, ImportPreparationV1Serde} from '@research-assistant/workbench-backend-sdk/nal-bootstrap';
import {KnowledgeTermSerde, KnowledgeConceptSerde, type KnowledgeTerm, type KnowledgeConcept} from '@research-assistant/workbench-backend-sdk/knowledge-snapshot';
import {NalTermSerde, NalStateSerde} from '@research-assistant/workbench-backend-sdk/nal-state';
import {encodeCanonicalJsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';
import {fromValue, toValue, object, array, text} from './fixture.mts';
test('source_probe_empty_variants_and_call_keys_reject_hidden_authority', () => {
  const boolProbe = SourceProbeSerde<boolean>({kind: 'bool'}); for (const state of ['skipped', 'deferred']) {const value = {state}; expect(() => fromValue(boolProbe, structuredClone(value))).not.toThrow(); expect(() => fromValue(boolProbe, {...value, sql: 'hidden'})).toThrow();}
  for (const value of [{state: 'available', value: true, handle: 'private'}, {state: 'available'}, {state: 'unknown'}]) expect(() => fromValue(boolProbe, value)).toThrow(); for (const kind of ['membership', 'tagged', 'linkedPredicate', 'subFieldPredicate', 'repairPredicate']) {expect(() => fromValue(ConceptCallKeyV1Serde, {kind})).not.toThrow(); expect(() => fromValue(ConceptCallKeyV1Serde, {kind, invoke: true})).toThrow();}
  const optional = SourceProbeSerde<KnowledgeTerm | null>({kind: 'option', item: KnowledgeTermSerde.shape}); expect(fromValue(optional, {state: 'available', value: null})).toEqual({state: 'available', value: null});
});
test('original_knowledge_eight_and_fifteen_field_snapshots_keep_names_order_and_metadata', () => {
  const term: KnowledgeTerm = {id: 't', text: ' Text ', normalizedText: 'text', language: '', provenanceKind: 'human_original', revision: 9223372036854775807n, createdAt: 'sql-created', updatedAt: 'sql-updated'}, direct = text(KnowledgeTermSerde.encode(term)); expect(direct.startsWith('{"id":"t","text":" Text ","normalizedText":"text","language":""')).toBe(true);
  const value = object(toValue(KnowledgeTermSerde, term)); expect(Object.keys(value)).toHaveLength(8); expect(fromValue(KnowledgeTermSerde, structuredClone(value))).toEqual(term); expect(KnowledgeTermSerde.decode(encodeCanonicalJsonValue(value))).toEqual(term);
  const concept: KnowledgeConcept = {id: 'c', preferredTerm: {...term}, terms: [term], label: 'Label', explanation: '', disambiguation: '', domain: '', tradition: '', period: '', provenanceKind: 'human_original', revision: -9223372036854775808n, definitionCount: 7n, sourceCount: 9n, createdAt: 'concept-sql-created', updatedAt: 'concept-sql-updated'}; expect(text(KnowledgeConceptSerde.encode(concept)).startsWith('{"id":"c","preferredTerm":')).toBe(true); const wire = object(toValue(KnowledgeConceptSerde, concept)); expect(Object.keys(wire)).toHaveLength(15); expect(array(wire.terms)[0]).toEqual(wire.preferredTerm); expect(object(wire.preferredTerm).createdAt).toBe('sql-created'); expect(KnowledgeConceptSerde.decode(encodeCanonicalJsonValue(wire))).toEqual(concept);
});
test('fact_term_is_not_the_more_permissive_query_language_and_historical_strings_remain_strings', () => {
  for (const value of [{kind: 'variable', name: 'x'}, {kind: 'concept', id: 'c', extra: true}, {kind: 'statement', subject: {kind: 'concept', id: 'c'}, predicate: {kind: 'paper', id: 'p'}}]) expect(() => fromValue(NalTermSerde, value)).toThrow();
  const state = fromValue(NalStateSerde, {revision: -7n, concepts: [{id: 'historical-id', label: 'l', explanation: '', revision: -1n, conceptKind: 'historical-string'}], statements: [], annotations: [], rules: [{id: 'r', kind: 'historical-rule', relationConceptId: 'historical-id'}]}); expect(state.concepts[0].conceptKind).toBe('historical-string'); expect(object(array(object(toValue(NalStateSerde, state)).rules)[0]).kind).toBe('historical-rule');
});
test('boxed_fixed_import_groups_keep_the_flat_wire_and_reject_extra_fields', () => {
  const value = {kind: 'prepared', membership: null, tagged: null, collections: [], linkedPredicate: null, typePredicates: [], relatedFieldProbe: null, subfieldPredicate: null, linkedStatements: [], relationStatements: [], membershipStatements: [], assignmentStatements: []}; expect(toValue(ImportPreparationV1Serde, fromValue(ImportPreparationV1Serde, structuredClone(value)))).toEqual(value); expect(() => fromValue(ImportPreparationV1Serde, {...value, steps: []})).toThrow();
});
