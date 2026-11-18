/** Both original writing_context/tests.rs cases; UUID parsing stays with the actual public codec. */
import {expect, test} from 'vitest';
import * as c from '@research-assistant/workbench-backend-sdk/writing-context';
import * as project from '@research-assistant/workbench-backend-sdk/writing-project';
import {fromValue, toValue, object, array} from './fixture.mts';
const NIL = '00000000-0000-0000-0000-000000000000';
test('original_request_retains_optional_fields_nil_ids_and_uuid_spelling', () => {
  const raw = {manuscriptId: '00000000000000000000000000000000', files: [{relativePath: 'main.tex', expectedDiskSha256: 'A'.repeat(64)}]}, request = fromValue(c.WritingContextRequestSerde, structuredClone(raw)); expect(request.manuscriptId).toBe(NIL); expect(request.files[0].buffer).toBeNull(); expect(request.files[0].selection).toBeNull(); const unknown = object(structuredClone(raw)); object(array(unknown.files)[0]).directory = 'synthetic'; expect(() => fromValue(c.WritingContextRequestSerde, unknown)).toThrow();
  const serialized = object(toValue(c.WritingContextRequestSerde, request)); expect(object(array(serialized.files)[0]).buffer).toBeNull(); object(array(serialized.files)[0]).buffer = {revision: NIL, text: '草稿'}; expect(() => fromValue(c.WritingContextRequestSerde, serialized)).not.toThrow();
});
test('context_stage_uses_closed_project_protocol_and_original_error_identity', () => {
  const input: project.Input = {kind: 'context', input: {phase: 'validate', request: {manuscriptId: NIL, files: []}}}; expect(project.inputOperation(input)).toBe('context'); const output: project.Output = {input, decision: {kind: 'context', decision: {phase: 'rejected', reason: 'invalidInput'}}}, raw = object(toValue(project.OutputSerde, output)); expect(object(raw.input).kind).toBe('context'); expect(object(object(raw.decision).decision).reason).toBe('invalidInput'); expect(fromValue(project.OutputSerde, raw)).toEqual(output); expect(c.writingContextErrorMessage('conflict')).toBe('writing context changed; refresh its snapshot');
  expect(() => fromValue(c.ContextInputSerde, {phase: 'materialize', manuscriptId: NIL})).toThrow(); expect(() => fromValue(c.ContextInputSerde, {phase: 'validate', request: {manuscriptId: NIL, files: []}, sql: 'select 1'})).toThrow();
});
