/** All original nal_annotation.rs three test bodies. */
import {expect, test} from 'vitest';
import * as a from '@research-assistant/workbench-backend-sdk/nal-annotation';
import {fromValue, toValue, object} from './fixture.mts';
test('original_request_and_annotation_json_shapes_remain_exact', () => {
  const request = {targetKind: 'concept', targetId: ' concept ', title: ' Raw title '}, decoded = fromValue(a.NalAnnotationRequestSerde, request); expect(decoded.targetId).toBe(' concept '); expect(decoded.title).toBe(' Raw title '); expect(toValue(a.NalAnnotationRequestSerde, decoded)).toEqual(request);
  const annotation = {id: 'annotation', targetKind: 'statement', targetId: 'target', notePageId: 'original-note'}; expect(toValue(a.NalAnnotationSerde, fromValue(a.NalAnnotationSerde, annotation))).toEqual(annotation);
});
test('original_contracts_reject_unknown_missing_or_wrongly_typed_fields', () => {
  const request = {targetKind: 'concept', targetId: 'id', title: 'Title'}; for (const invalid of [{...request, sql: 'no'}, {target_kind: 'concept', targetId: 'id', title: 'Title'}, {targetKind: 'concept', targetId: 'id'}, {targetKind: 'concept', targetId: 1n, title: 'Title'}]) expect(() => fromValue(a.NalAnnotationRequestSerde, invalid)).toThrow(); expect(() => fromValue(a.NalAnnotationRequestSerde, request)).not.toThrow();
  for (const invalid of [{id: 'a', targetKind: 'concept', targetId: 'id', notePageId: 'n', status: 'trashed'}, {id: 'a', targetKind: 'concept', targetId: 'id'}, {id: 'a', targetKind: 'concept', targetId: 'id', notePageId: null}]) expect(() => fromValue(a.NalAnnotationSerde, invalid)).toThrow();
});
test('snapshot_and_plan_round_trip_only_their_typed_shapes', () => {
  const annotation: a.NalAnnotation = {id: 'a', targetKind: 'concept', targetId: 'c', notePageId: 'n'}, snapshot = {annotations: [{...annotation}], targetExists: false}, wire = object(toValue(a.NalAnnotationSnapshotSerde, snapshot)); expect(wire.targetExists).toBe(false); expect(fromValue(a.NalAnnotationSnapshotSerde, wire)).toEqual(snapshot);
  for (const plan of [{kind: 'existing', annotation}, {kind: 'create', targetKind: 'statement', targetId: ' raw ', title: ' raw title '}] satisfies a.NalAnnotationPlan[]) expect(fromValue(a.NalAnnotationPlanSerde, toValue(a.NalAnnotationPlanSerde, plan))).toEqual(plan);
  expect(() => fromValue(a.NalAnnotationSnapshotSerde, {annotations: [], targetExists: true, connection: 'no'})).toThrow(); expect(() => fromValue(a.NalAnnotationPlanSerde, {kind: 'create', targetKind: 'concept', targetId: 'c', title: 'Title', transaction: 'no'})).toThrow();
});
