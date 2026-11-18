/** Complete original protocol/tests.rs eight cases, including 3 MB and 64 MiB boundaries. */
import {expect, test} from 'vitest';
import {FrameDecoder} from '@research-assistant/agent-api/mcp';
import * as p from '@research-assistant/workbench-backend-sdk/protocol';
import type {JsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';
import {encodeJsonValue, decodeJsonValue, object, toValue, fromValue, text} from './fixture.mts';
function request(body: p.RequestBody): p.Request {return {protocolVersion: p.PROTOCOL_VERSION, pluginId: p.PLUGIN_ID, packageKey: 'ab'.repeat(32), instanceId: '10000000-0000-4000-8000-000000000001', requestId: '20000000-0000-4000-8000-000000000002', body};}
function result(preview: p.ImportPreview): p.ResponseBody {return {kind: 'previewImportResult', outcome: {status: 'success', preview}};}
function rejected(action: () => unknown, code: p.ProtocolError['code']): void {try {action(); throw new Error('original protocol unexpectedly accepted');} catch (cause) {expect(cause).toBeInstanceOf(p.ProtocolError); if (!(cause instanceof p.ProtocolError)) throw cause; expect(cause.code).toBe(code);}}
test('v1_canonical_frames_keep_exact_json_bytes_and_original_codec_errors', () => {
  const input = request({kind: 'initialize'}), expected = `{"protocolVersion":1,"pluginId":"writing_projects","packageKey":"${'ab'.repeat(32)}","instanceId":"10000000-0000-4000-8000-000000000001","requestId":"20000000-0000-4000-8000-000000000002","body":{"kind":"initialize"}}\n`;
  expect(Buffer.from(p.encodeRequest(input))).toEqual(Buffer.from(expected)); expect(p.decodeRequest(Buffer.from(expected.trimEnd()))).toEqual(input);
  const response = p.responseForRequest(input, {kind: 'initialized', capability: p.CAPABILITY_ID, version: 1}), expectedResponse = expected.replace('"kind":"initialize"', '"kind":"initialized","capability":"writing.import-preview","version":1'); expect(Buffer.from(p.encodeResponse(response))).toEqual(Buffer.from(expectedResponse)); expect(p.decodeResponse(Buffer.from(expectedResponse.trimEnd()))).toEqual(response);
  rejected(() => p.decodeRequest(new Uint8Array()), 'FrameBudget'); rejected(() => p.decodeRequest(Buffer.from(expected)), 'InvalidFrame'); rejected(() => p.decodeRequest(Buffer.from('{}\r')), 'InvalidFrame');
});
test('wire_shape_is_camel_case_and_replies_match_complete_identity_and_kind', () => {
  const input = request({kind: 'previewImport', sourcePath: '/tmp/source.zip'}), wire = p.encodeRequest(input), value = object(decodeJsonValue(wire)); expect(value.body).toEqual({kind: 'previewImport', sourcePath: '/tmp/source.zip'}); expect(value.protocolVersion).toBe(1n);
  const frames = FrameDecoder.withMaxFrameBytes(p.MAX_FRAME_BYTES).push(wire); expect(p.decodeRequest(frames[0])).toEqual(input); const response = p.responseForRequest(input, result({fileCount: 2n, byteSize: 41n, rootCandidates: ['main.tex']})); expect(() => p.validateResponseForRequest(response, input)).not.toThrow(); const responseWire = p.encodeResponse(response); expect(p.decodeResponse(responseWire.slice(0, -1))).toEqual(response);
  for (const field of ['packageKey', 'instanceId', 'requestId']) {const other = object(toValue(p.ResponseSerde, response)); other[field] = field === 'packageKey' ? 'cd'.repeat(32) : '30000000-0000-4000-8000-000000000003'; const parsed = fromValue(p.ResponseSerde, other); rejected(() => p.validateResponseForRequest(parsed, input), 'ResponseMismatch');}
  rejected(() => p.validateResponseForRequest(p.responseForRequest(input, {kind: 'shutdownComplete'}), input), 'ResponseMismatch');
});
test('rejects_unknown_methods_fields_versions_and_noncanonical_identities', () => {
  const original = object(toValue(p.RequestSerde, request({kind: 'initialize'})));
  for (const [field, value] of [['protocolVersion', 2n], ['pluginId', 'literature_library'], ['packageKey', 'AB'.repeat(32)], ['packageKey', 'a'.repeat(63)], ['instanceId', '10000000000040008000000000000001'], ['requestId', 'not-a-uuid']] satisfies [string, JsonValue][]) {const invalid = structuredClone(original); invalid[field] = value; rejected(() => p.decodeRequest(encodeJsonValue(invalid)), 'InvalidEnvelope');}
  for (const invalid of [{kind: 'initialize', extra: true}, {kind: 'shutdown', extra: true}, {kind: 'shellExec'}, {kind: 'previewImport', sourcePath: '/tmp/a', extra: true}]) {const value = structuredClone(original); value.body = invalid; rejected(() => p.decodeRequest(encodeJsonValue(value)), 'InvalidFrame');}
  const invalid = {...original, extra: true}; rejected(() => p.decodeRequest(encodeJsonValue(invalid)), 'InvalidFrame'); for (const value of [Uint8Array.of(255), Buffer.from('{}{}'), Buffer.from('{}\n'), Buffer.from('{'), Buffer.from('[]')]) rejected(() => p.decodeRequest(value), 'InvalidFrame');
});
test('rejects_unknown_reply_fields_and_error_codes_and_checks_capability', () => {
  const initialize = request({kind: 'initialize'}), response = p.responseForRequest(initialize, {kind: 'initialized', capability: p.CAPABILITY_ID, version: 1}); expect(() => p.validateResponseForRequest(response, initialize)).not.toThrow();
  for (const [field, value] of [['capability', 'writing.other'], ['version', 2n], ['extra', true]] satisfies [string, JsonValue][]) {const invalid = object(toValue(p.ResponseSerde, response)); object(invalid.body)[field] = value; expect(() => p.decodeResponse(encodeJsonValue(invalid))).toThrow();}
  const input = request({kind: 'previewImport', sourcePath: '/tmp/a'}), failure = p.responseForRequest(input, {kind: 'previewImportResult', outcome: {status: 'failure', error: {code: 'invalid_input', message: '稿件路径无效'}}});
  let invalid = object(toValue(p.ResponseSerde, failure)); const error = object(object(object(invalid.body).outcome).error); expect(error.code).toBe('invalid_input'); error.code = 'plugin_host_timeout'; rejected(() => p.decodeResponse(encodeJsonValue(invalid)), 'InvalidFrame');
  invalid = object(toValue(p.ResponseSerde, p.responseForRequest(input, {kind: 'shutdownComplete'}))); object(invalid.body).extra = true; rejected(() => p.decodeResponse(encodeJsonValue(invalid)), 'InvalidFrame'); invalid = object(toValue(p.ResponseSerde, failure)); object(object(object(invalid.body).outcome).error).extra = true; rejected(() => p.decodeResponse(encodeJsonValue(invalid)), 'InvalidFrame');
});
test('error_budget_counts_utf8_bytes_and_never_truncates', () => {
  const input = request({kind: 'previewImport', sourcePath: '/tmp/a'}), original = p.responseForRequest(input, {kind: 'previewImportResult', outcome: {status: 'failure', error: {code: 'storage_error', message: 'é'.repeat(p.MAX_ERROR_BYTES / 2)}}}); expect(() => p.encodeResponse(original)).not.toThrow();
  if (original.body.kind !== 'previewImportResult' || original.body.outcome.status !== 'failure') throw new Error('unreachable original failure'); const response: p.Response = {...original, body: {...original.body, outcome: {...original.body.outcome, error: {...original.body.outcome.error, message: original.body.outcome.error.message + 'a'}}}}; rejected(() => p.encodeResponse(response), 'ErrorBudget'); rejected(() => p.decodeResponse(p.ResponseSerde.encode(response)), 'ErrorBudget');
});
test('valid_large_preview_exceeds_mcp_budget_without_changing_mcp_decoder', () => {
  const input = request({kind: 'previewImport', sourcePath: '/tmp/a'}), response = p.responseForRequest(input, result({fileCount: 3000n, byteSize: 3000n, rootCandidates: Array.from({length: 3000}, (_, index) => `${String(index).padStart(4, '0')}/${'x'.repeat(980)}.tex`)})), wire = p.encodeResponse(response);
  expect(wire.length).toBeGreaterThan(2 * 1024 * 1024); expect(() => new FrameDecoder().push(wire)).toThrow(); const decoder = FrameDecoder.withMaxFrameBytes(p.MAX_FRAME_BYTES), frames: Uint8Array[] = []; for (let offset = 0; offset < wire.length; offset += 8192) frames.push(...decoder.push(wire.subarray(offset, offset + 8192))); expect(decoder.isEmpty()).toBe(true); expect(frames).toHaveLength(1); expect(p.decodeResponse(frames[0])).toEqual(response);
});
test('preview_results_keep_original_count_byte_and_path_limits', () => {
  const input = request({kind: 'previewImport', sourcePath: '/tmp/a'}), boundary: p.ImportPreview = {fileCount: 10000n, byteSize: 512n * 1024n * 1024n, rootCandidates: ['é'.repeat(510) + '.tex']}, response = p.responseForRequest(input, result({...boundary})), wire = p.encodeResponse(response); expect(p.decodeResponse(wire.slice(0, -1))).toEqual(response);
  const unchanged = p.responseForRequest(input, result({fileCount: 3n, byteSize: 1n, rootCandidates: ['z.tex', 'main.tex', 'a//b.tex']})), originalWire = p.encodeResponse(unchanged); expect(p.decodeResponse(originalWire.slice(0, -1))).toEqual(unchanged);
  const invalid: p.ImportPreview[] = [{...boundary, fileCount: 10001n}, {...boundary, fileCount: 18446744073709551615n}, {...boundary, byteSize: 512n * 1024n * 1024n + 1n}, {...boundary, byteSize: 18446744073709551615n}, {...boundary, fileCount: 0n}]; for (const path of ['x'.repeat(1025), '../main.tex', '/main.tex', 'CON.tex', '.agent-before-root.tex']) invalid.push({...boundary, rootCandidates: [path]}); for (const preview of invalid) {const output = p.responseForRequest(input, result(preview)); rejected(() => p.encodeResponse(output), 'InvalidPreview'); rejected(() => p.decodeResponse(p.ResponseSerde.encode(output)), 'InvalidPreview');}
});
test('complete_wire_budget_includes_newline_and_rejects_one_byte_over', () => {
  let input = request({kind: 'previewImport', sourcePath: ''}); const overhead = p.encodeRequest(input).length; input = {...input, body: {kind: 'previewImport', sourcePath: 'x'.repeat(p.MAX_FRAME_BYTES - overhead)}};
  {const wire = p.encodeRequest(input); expect(wire.length).toBe(p.MAX_FRAME_BYTES); const frames = FrameDecoder.withMaxFrameBytes(p.MAX_FRAME_BYTES).push(wire); expect(p.decodeRequest(frames[0])).toEqual(input);}
  if (input.body.kind !== 'previewImport') throw new Error('unreachable original preview'); input = {...input, body: {...input.body, sourcePath: input.body.sourcePath + 'x'}}; rejected(() => p.encodeRequest(input), 'FrameBudget'); rejected(() => p.decodeRequest(new Uint8Array(p.MAX_FRAME_BYTES).fill(120)), 'FrameBudget');
});
