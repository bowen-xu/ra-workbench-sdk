/** All three original import_jobs/tests.rs cases; original job golden is independently retained. */
import {expect, test} from 'vitest';
import * as j from '@research-assistant/workbench-backend-sdk/import-jobs';
import {CatalogInputSerde, CatalogOutputSerde, catalogInputOperation, catalogOutputOperation, type CatalogOperation} from '@research-assistant/workbench-backend-sdk/catalog';
import type {JsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';
import {fromValue, toValue, roundtrip, text} from './fixture.mts';
import {IMPORTED_JOB_GOLDEN} from './duplicate-import-original-resources.mts';
test('original_job_and_result_output_keep_order_nulls_and_unrestricted_strings', () => {
  const job: j.ImportedJob = {id: ' raw\0id ', state: 'legacy-state', sourceKind: 'other-source', totalCount: 3n, completedCount: 1n, cancellationRequested: true, results: [{inputLabel: ' raw label ', rawInput: '{"raw":true}', state: 'pending', itemId: null, errorMessage: ''}], createdAt: 'raw-created', updatedAt: 'raw-updated'}; expect(j.importedJobId(job)).toBe(' raw\0id '); const encoded = text(j.ImportedJobSerde.encode(job)); expect(encoded).toBe(IMPORTED_JOB_GOLDEN); expect(j.ImportedJobSerde.decode(Buffer.from(encoded))).toEqual(job);
});
test('requests_and_new_containers_are_closed_but_original_draft_defaults_remain', () => {
  for (const value of [{kind: 'bibtex', drafts: [{itemType: 'document', title: ' raw ', legacy: true}]}, {kind: 'get', id: ''}, {kind: 'list'}, {kind: 'cancel', id: ' raw\0id '}]) {const request = fromValue(j.ImportJobsRequestV1Serde, structuredClone(value)); expect(roundtrip(j.ImportJobsRequestV1Serde, request)).toEqual(request); expect(() => fromValue(j.ImportJobsRequestV1Serde, {...value, sql: 'private SQL must not be callable'})).toThrow();}
  const input = fromValue(j.PrepareBibtexInputV1Serde, {inputs: [{draft: {itemType: 'document', title: ' raw ', legacy: true, creators: [{familyName: ' Raw ', givenName: ' Name ', legacy: true}]}, doi: {display: '', normalized: ''}}]}); expect(input.inputs[0].draft.creators[0].role).toBe('author'); expect(input.inputs[0].draft.creators[0].literalName).toBe(''); expect(input.inputs[0].draft.title).toBe(' raw '); expect(input.inputs[0].draft.tags).toEqual([]);
  for (const value of [{status: 'rejected', reason: {kind: 'emptyTitle', steps: []}, message: '标题不能为空'}, {status: 'rejected', reason: {kind: 'emptyTitle'}, message: '标题不能为空', transaction: 'private'}]) expect(() => fromValue(j.BibtexPreparationV1Serde, value)).toThrow();
});
test('both_new_catalog_operations_keep_exact_wire_shapes_and_result_identity', () => {
  for (const [value, operation] of [[{kind: 'prepareBibtex', input: {inputs: []}}, 'prepareBibtex'], [{kind: 'projectImportJobs', input: {kind: 'cancel', affectedRows: 0n}}, 'projectImportJobs']] satisfies [JsonValue, CatalogOperation][]) {const input = fromValue(CatalogInputSerde, structuredClone(value)); expect(catalogInputOperation(input)).toBe(operation); expect(toValue(CatalogInputSerde, input)).toEqual(value); expect(() => fromValue(CatalogInputSerde, {...value, program: 'private'})).toThrow();}
  for (const [value, operation] of [[{kind: 'bibtexPreparation', outcome: {status: 'rejected', reason: {kind: 'emptyTitle'}, message: '标题不能为空'}}, 'prepareBibtex'], [{kind: 'importJobsProjection', outcome: {status: 'success', result: {kind: 'done'}}}, 'projectImportJobs']] satisfies [JsonValue, CatalogOperation][]) {const output = fromValue(CatalogOutputSerde, structuredClone(value)); expect(catalogOutputOperation(output)).toBe(operation); expect(toValue(CatalogOutputSerde, output)).toEqual(value);}
  expect(toValue(j.ImportJobsProjectionInputV1Serde, {kind: 'jobs', expectedIds: [], rows: []})).toEqual({kind: 'jobs', expectedIds: [], rows: []}); expect(() => fromValue(CatalogInputSerde, {kind: 'projectImportJobs', input: {kind: 'cancel', affectedRows: 0n, sql: 'private'}})).toThrow();
});
