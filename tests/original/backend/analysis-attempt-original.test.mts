/** Complete original analysis_attempt.rs two test bodies. */
import {expect, test} from 'vitest';
import {AnalysisAttemptWorkflowObservationSerde as Workflow, AnalysisAttemptTurnObservationSerde as Turn, AnalysisAttemptPlanSerde as Plan} from '@research-assistant/workbench-backend-sdk/analysis-attempt';
import type {JsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';
import {fromValue, toValue} from './fixture.mts';
test('observation_codec_preserves_raw_status_ids_order_and_signed_attempt_numbers', () => {
  const wire = {status: 'unknown status', turns: [{id: '', kind: ' raw-kind ', status: '', attemptNumbers: [9n, -1n, 0n, 9223372036854775807n, -9223372036854775808n]}, {id: ' raw id ', kind: 'paper_overview', status: 'failed', attemptNumbers: []}]};
  expect(toValue(Workflow, fromValue(Workflow, wire))).toEqual(wire); const plan = {turnId: ' raw id ', nextAttempt: -1n}; expect(toValue(Plan, fromValue(Plan, plan))).toEqual(plan);
});
test('observation_codec_does_not_accept_private_owners_or_coerce_field_types', () => {
  const original = {status: 'preparing', turns: []};
  for (const [field, value] of [['providerId', 'no'], ['connection', 'no'], ['turns', null], ['status', 1n]] satisfies [string, JsonValue][]) {const invalid: Record<string, JsonValue> = structuredClone(original); invalid[field] = value; expect(() => fromValue(Workflow, invalid)).toThrow();}
  expect(() => fromValue(Turn, {id: 't', kind: 'paper_overview', status: 'failed', attemptNumbers: [1.5]})).toThrow(); expect(() => fromValue(Plan, {turnId: 't', nextAttempt: 1n, attemptId: 'no'})).toThrow();
});
