/** Both original paper_context_wire/tests.rs envelope cases. */
import {expect, test} from 'vitest';
import * as p from '@research-assistant/workbench-backend-sdk/paper-context-wire';
import {defineSerde} from '@research-assistant/workbench-backend-sdk/serde';
import type {JsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';
import {fromValue, roundtrip} from './fixture.mts';
test('every_envelope_rejects_additional_authority_and_the_unpublished_json_payload', () => {
  for (const operation of ['build', 'project', 'digest', 'preview', 'prepare']) {expect(() => fromValue(p.PaperContextInputV1Serde, {operation, cborBase64: 'AA==', database: 'connection'})).toThrow(); for (const value of [{operation}, {operation, candidateJson: '{}'}]) expect(() => fromValue(p.PaperContextInputV1Serde, value)).toThrow();}
  expect(() => fromValue(p.PaperContextInputV1Serde, {operation: 'executeSql', cborBase64: 'AA=='})).toThrow(); expect(() => fromValue(p.PaperContextDecisionV1Serde, {status: 'unavailable', sql: 'statement'})).toThrow(); expect(() => fromValue(p.PaperContextOutcomeV1Serde, {input: {operation: 'digest', cborBase64: 'AA=='}, decision: {status: 'digested', contextHash: 'hash'}, handle: 'scope'})).toThrow();
});
test('binary_leaves_do_not_spend_catalog_depth_or_change_the_opaque_input_binding', () => {
  const value = {text: '证据🧪', nested: [null, 1n, -0.0]}, codec = defineSerde<JsonValue>({kind: 'json'}), cborBase64 = p.encodePayload(value, codec), outcome: p.PaperContextOutcomeV1 = {input: {operation: 'build', cborBase64}, decision: {status: 'built', preparedCborBase64: cborBase64}}; expect(roundtrip(p.PaperContextOutcomeV1Serde, outcome)).toEqual(outcome);
});
