/** Original trash_cleanup/tests.rs two cases and ordered plan helper. */
import {expect, test} from 'vitest';
import * as c from '@research-assistant/workbench-backend-sdk/trash-cleanup';
import {CatalogInputSerde, CatalogOutputSerde, catalogInputOperation, catalogOutputOperation, type CatalogInput, type CatalogOutput} from '@research-assistant/workbench-backend-sdk/catalog';
import type {JsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';
import {fromValue, toValue, object, array, text} from './fixture.mts';
function plan(): c.CleanupPlanV1 {return {softOwners: ['soft'], relations: [{id: 'left', child: 'child', parent: 'parent'}, {id: 'right', child: 'child', parent: 'parent'}], deleteTables: ['child', 'parent']};}
test('zero_data_request_and_ordered_plan_have_exact_finite_wire_shapes', () => {
  const input: CatalogInput = {kind: 'prepareTrashCleanup'}; expect(catalogInputOperation(input)).toBe('prepareTrashCleanup'); expect(text(CatalogInputSerde.encode(input))).toBe('{"kind":"prepareTrashCleanup"}'); expect(CatalogInputSerde.decode(Buffer.from('{"kind":"prepareTrashCleanup"}'))).toEqual(input);
  const output: CatalogOutput = {kind: 'trashCleanupPreparation', outcome: {status: 'ready', plan: plan()}}; expect(catalogOutputOperation(output)).toBe('prepareTrashCleanup'); const value = toValue(CatalogOutputSerde, output); expect(value).toEqual({kind: 'trashCleanupPreparation', outcome: {status: 'ready', plan: {softOwners: ['soft'], relations: [{id: 'left', child: 'child', parent: 'parent'}, {id: 'right', child: 'child', parent: 'parent'}], deleteTables: ['child', 'parent']}}}); expect(fromValue(CatalogOutputSerde, value)).toEqual(output); expect(toValue(c.TrashCleanupPreparationV1Serde, {status: 'rejected', code: 'plan_cycle'})).toEqual({status: 'rejected', code: 'plan_cycle'}); expect(c.cleanupPlanRejectionCodeV1AsStr('plan_cycle')).toBe('LITERATURE_CLEANUP_PLAN_CYCLE');
});
test('request_cannot_carry_data_scope_sql_or_execution_authority', () => {
  for (const field of ['itemId', 'rowid', 'table', 'sql', 'steps', 'plan']) expect(() => fromValue(CatalogInputSerde, {kind: 'prepareTrashCleanup', [field]: 'PRIVATE_SCOPE'})).toThrow();
  const output = object(toValue(CatalogOutputSerde, {kind: 'trashCleanupPreparation', outcome: {status: 'ready', plan: plan()}})), mutations: readonly ((v: Record<string, JsonValue>) => void)[] = [v => {object(v.outcome).itemId = 'private';}, v => {object(object(v.outcome).plan).sql = 'private';}, v => {object(array(object(object(v.outcome).plan).relations)[0]).columns = [];}, v => {object(object(v.outcome).plan).deleteTables = [0n];}]; for (const mutate of mutations) {const invalid = structuredClone(output); mutate(invalid); expect(() => fromValue(CatalogOutputSerde, invalid)).toThrow();} output.outcome = {status: 'rejected', code: 'unknown'}; expect(() => fromValue(CatalogOutputSerde, output)).toThrow();
});
