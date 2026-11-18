/** Original catalog/bootstrap_tests.rs three cases and complete fixture/calls/source helpers. */
import {expect, test} from 'vitest';
import type {BootstrapInputV1, BootstrapPreparationV1} from '@research-assistant/workbench-backend-sdk/nal-bootstrap';
import {CatalogInputSerde, CatalogOutputSerde, CatalogOperationSerde, catalogInputOperation, catalogOutputOperation, type CatalogInput, type CatalogOutput, type CatalogOperation} from '@research-assistant/workbench-backend-sdk/catalog';
import type {JsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';
import {fromValue, toValue, roundtrip, object} from './fixture.mts';
function fixture(): readonly [BootstrapInputV1, BootstrapPreparationV1] {
  const rawState = {revision: -7n, concepts: [], statements: [], annotations: [], relationConceptIds: []}, skipped = {state: 'skipped'} as const;
  const input: BootstrapInputV1 = {source: {legacyImported: {state: 'available', value: true}, collections: skipped, relationTypes: skipped, relatedFieldUsed: skipped, relations: skipped, memberships: skipped, assignments: skipped, repairVersion: {state: 'available', value: 1n}, repairRecords: skipped, cleanupExists: {state: 'available', value: false}, rawState: {state: 'available', value: structuredClone(rawState)}, occupiedNameKeys: skipped, configuredEmbedding: skipped}, probes: {concepts: [], termKeys: [], statementCount: 0n, representationRenderVersion: 'concept-identity-v1', semanticNamespace: 'accepted_concepts', semanticSpace: skipped, earliestUnavailable: null, terminal: null}, facts: {terms: [], generation: skipped, nextGeneration: skipped, concepts: []}, identities: {concepts: [], generationId: null, statementIds: []}};
  const plan: BootstrapPreparationV1 = {concepts: [], import: {kind: 'skipped'}, repair: {kind: 'skipped'}, cleanup: {kind: 'skipped'}, finalProjection: {kind: 'prepared', rawState, rules: []}, terminal: null}; return [input, plan];
}
function calls(): readonly (readonly [CatalogInput, CatalogOutput, CatalogOperation])[] {const [input, plan] = fixture(); return [[{kind: 'prepareNalBootstrapProbes', source: structuredClone(input.source)}, {kind: 'nalBootstrapProbes', outcome: structuredClone(input.probes)}, 'prepareNalBootstrapProbes'], [{kind: 'prepareNalBootstrap', input}, {kind: 'nalBootstrapPlan', outcome: plan}, 'prepareNalBootstrap']];}
function source(value: Record<string, JsonValue>): Record<string, JsonValue> {return value.kind === 'prepareNalBootstrapProbes' ? object(value.source) : object(object(value.input).source);}
test('two_closed_bootstrap_calls_and_boxed_responses_round_trip_with_their_exact_operation', () => {
  for (const [input, output, operation] of calls()) {expect(roundtrip(CatalogInputSerde, input)).toEqual(input); expect(catalogInputOperation(input)).toBe(operation); expect(catalogOutputOperation(output)).toBe(operation); expect(object(toValue(CatalogInputSerde, input)).kind).toEqual(toValue(CatalogOperationSerde, operation)); expect(roundtrip(CatalogOutputSerde, output)).toEqual(output); const outcome = object(toValue(CatalogOutputSerde, output)).outcome; expect(outcome !== null && typeof outcome === 'object' && !Array.isArray(outcome)).toBe(true);}
});
test('bootstrap_inputs_reject_extra_sql_steps_and_private_failure_details_without_decoding_future_facts', () => {
  for (const [input] of calls()) {
    const original = object(toValue(CatalogInputSerde, input)); for (const field of ['sql', 'steps', 'transaction']) {const value = structuredClone(original); value[field] = []; expect(() => fromValue(CatalogInputSerde, value), field).toThrow();}
    let value = structuredClone(original); source(value).collections = {state: 'deferred', sqliteCause: 'private'}; expect(() => fromValue(CatalogInputSerde, value)).toThrow();
    value = structuredClone(original); source(value).legacyImported = {state: 'available', value: 'true'}; expect(() => fromValue(CatalogInputSerde, value)).toThrow();
    value = structuredClone(original); object(object(source(value).rawState).value).statements = [{id: 'legacy', subjectJson: 'not JSON', predicateJson: 'null', origin: 'human'}]; expect(() => fromValue(CatalogInputSerde, value)).not.toThrow();
  }
});
test('bootstrap_outputs_reject_unknown_phase_shapes_and_injected_execution_fields', () => {
  for (const [, output] of calls()) {
    const original = object(toValue(CatalogOutputSerde, output)); for (const phase of ['runArbitrarySql', {sql: 'private'}, null]) {const value = structuredClone(original); object(value.outcome).terminal = {phase, conceptKey: null, statementId: null, reason: {kind: 'deferred'}}; expect(() => fromValue(CatalogOutputSerde, value)).toThrow();}
    let value = structuredClone(original); object(value.outcome).terminal = {phase: 'finalLoad', conceptKey: null, statementId: null, reason: {kind: 'deferred', sql: 'private'}}; expect(() => fromValue(CatalogOutputSerde, value)).toThrow(); value = structuredClone(original); object(value.outcome).steps = []; expect(() => fromValue(CatalogOutputSerde, value)).toThrow();
  }
});
