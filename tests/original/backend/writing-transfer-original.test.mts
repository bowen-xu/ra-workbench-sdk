/** Both original writing_transfer.rs finite envelope/IPC result cases. */
import {expect, test} from 'vitest';
import * as transfer from '@research-assistant/workbench-backend-sdk/writing-transfer';
import * as project from '@research-assistant/workbench-backend-sdk/writing-project';
import {fromValue, toValue, roundtrip} from './fixture.mts';
test('transfer_uses_the_existing_project_envelope', () => {
  const input: project.Input = {kind: 'transfer', input: {kind: 'inspectImport', sourcePath: '/synthetic/project.zip'}}; expect(project.inputOperation(input)).toBe('transfer'); expect(roundtrip(project.InputSerde, input)).toEqual(input); expect(() => transfer.InputSerde.decode(Buffer.from('{"kind":"inspectImport","sourcePath":"/synthetic/project.zip","writer":true}'))).toThrow(); expect(() => transfer.DecisionSerde.decode(Buffer.from('{"kind":"rejected","code":"arbitrary_sql","message":"invalid"}'))).toThrow();
});
test('transfer_results_retain_the_original_ipc_field_names', () => {
  const result: project.ManuscriptExportResult = {destinationPath: '/synthetic/paper.pdf', fileCount: 1n, byteSize: 7n}, json = toValue(project.ManuscriptExportResultSerde, result); expect(json).toEqual({destinationPath: '/synthetic/paper.pdf', fileCount: 1n, byteSize: 7n}); expect(fromValue(project.ManuscriptExportResultSerde, json)).toEqual(result);
});
