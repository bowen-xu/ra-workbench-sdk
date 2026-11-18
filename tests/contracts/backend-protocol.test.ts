import {readFileSync} from 'node:fs';
import {describe, expect, test} from 'vitest';
import {FrameDecoder} from '@research-assistant/agent-api/mcp';
import {CAPABILITY_ID, MAX_ERROR_BYTES, MAX_FRAME_BYTES, ProtocolError,
  decodeRequest, decodeResponse, encodeRequest, encodeResponse, responseForRequest,
  validateRequest, validateResponse, validateResponseForRequest} from '@research-assistant/workbench-backend-sdk/protocol';
import type {Request, Response} from '@research-assistant/workbench-backend-sdk/protocol';

interface Golden {
  protocol: {initialize: string; initialized: string};
  protocolDecodes: {json: string; error: string | null}[];
  previewNumbers: {number: string; accepted: boolean}[];
}
const golden = JSON.parse(readFileSync(new URL('./backend-fixtures/path-golden.json', import.meta.url), 'utf8')) as Golden;
const bytes = (value: string) => new TextEncoder().encode(value);
const text = (value: Uint8Array) => new TextDecoder().decode(value);
const request = (body: Request['body'] = {kind: 'initialize'}): Request => ({
  protocolVersion: 1, pluginId: 'writing_projects', packageKey: 'ab'.repeat(32),
  instanceId: '10000000-0000-4000-8000-000000000001',
  requestId: '20000000-0000-4000-8000-000000000002', body,
});
function errorCode(callback: () => unknown): string | null {
  try {callback(); return null;}
  catch (error) {if (error instanceof ProtocolError) return error.code; throw error;}
}
const success = (fileCount = 2n, byteSize = 41n, rootCandidates = ['main.tex']): Response => responseForRequest(
  request({kind: 'previewImport', sourcePath: '/tmp/source.zip'}),
  {kind: 'previewImportResult', outcome: {status: 'success', preview: {fileCount, byteSize, rootCandidates}}});

describe('original writing preview protocol v1', () => {
  test('encodes original exact golden bytes and decodes delimiter-free frames', () => {
    const input = request();
    const output = responseForRequest(input, {kind: 'initialized', capability: CAPABILITY_ID, version: 1});
    expect(text(encodeRequest(input))).toBe(golden.protocol.initialize);
    expect(text(encodeResponse(output))).toBe(golden.protocol.initialized);
    expect(decodeRequest(bytes(golden.protocol.initialize.slice(0, -1)))).toEqual(input);
    expect(decodeResponse(bytes(golden.protocol.initialized.slice(0, -1)))).toEqual(output);
    const decoder = FrameDecoder.withMaxFrameBytes(MAX_FRAME_BYTES);
    const [frame] = decoder.push(encodeRequest(input));
    expect(frame).toBeDefined();
    if (frame) expect(decodeRequest(frame)).toEqual(input);
  });

  test.each(golden.protocolDecodes)('matches Rust parse outcome $error for $json', (entry) => {
    expect(errorCode(() => decodeRequest(bytes(entry.json)))).toBe(entry.error);
  });

  test('requires complete original envelope identity and matching response kind', () => {
    const input = request({kind: 'previewImport', sourcePath: '/tmp/a'});
    const output = success();
    expect(validateResponseForRequest(output, input)).toBeUndefined();
    for (const field of ['packageKey', 'instanceId', 'requestId'] as const) {
      const value = field === 'packageKey' ? 'cd'.repeat(32) : '30000000-0000-4000-8000-000000000003';
      expect(errorCode(() => validateResponseForRequest({...output, [field]: value}, input))).toBe('ResponseMismatch');
    }
    expect(errorCode(() => validateResponseForRequest(responseForRequest(input, {kind: 'shutdownComplete'}), input))).toBe('ResponseMismatch');
  });

  test('preserves canonical UUID spelling and exact SHA-256 package keys', () => {
    for (const patch of [{protocolVersion: 2}, {pluginId: 'literature_library'},
      {packageKey: 'AB'.repeat(32)}, {packageKey: 'a'.repeat(63)},
      {instanceId: '10000000000040008000000000000001'}, {requestId: 'not-a-uuid'}]) {
      expect(errorCode(() => validateRequest({...request(), ...patch}))).toBe('InvalidEnvelope');
    }
    expect(validateRequest({...request(), instanceId: '00000000-0000-0000-0000-000000000000'})).toBeUndefined();
    expect(errorCode(() => decodeRequest(bytes(JSON.stringify({...request(), protocolVersion: 0}))))).toBe('InvalidEnvelope');
    expect(errorCode(() => decodeRequest(bytes(JSON.stringify(request()).replace('"protocolVersion":1', '"protocolVersion":-0'))))).toBe('InvalidFrame');
  });

  test('rejects literal newlines, malformed UTF-8, extra items and over-budget frames', () => {
    expect(errorCode(() => decodeRequest(new Uint8Array()))).toBe('FrameBudget');
    expect(errorCode(() => decodeRequest(new Uint8Array(MAX_FRAME_BYTES)))).toBe('FrameBudget');
    for (const invalid of [new Uint8Array([255]), bytes('{}{}'), bytes('{}\n'), bytes('{}\r'), bytes('{'), bytes('[]')]) {
      expect(errorCode(() => decodeRequest(invalid))).toBe('InvalidFrame');
    }
  });

  test('preserves rejection of unknown fields in unit variants and nested types', () => {
    for (const body of [{kind: 'initialize', extra: true}, {kind: 'shutdown', extra: true},
      {kind: 'shellExec'}, {kind: 'previewImport', sourcePath: '/tmp/a', extra: true}]) {
      expect(errorCode(() => decodeRequest(bytes(JSON.stringify({...request(), body}))))).toBe('InvalidFrame');
    }
    const output = success();
    const raw = text(encodeResponse(output)).trimEnd();
    expect(errorCode(() => decodeResponse(bytes(raw.replace('"rootCandidates":', '"extra":true,"rootCandidates":'))))).toBe('InvalidFrame');
    expect(errorCode(() => decodeRequest(bytes(JSON.stringify({...request(), extra: true}))))).toBe('InvalidFrame');
    expect(errorCode(() => decodeRequest(bytes(text(encodeRequest(request({kind: 'previewImport', sourcePath: 'x'})))
      .trimEnd().replace('"x"', '"\\ud800"'))))).toBe('InvalidFrame');
  });

  test('counts original error budget in UTF-8 bytes and never truncates', () => {
    const failure = (message: string): Response => responseForRequest(request(),
      {kind: 'previewImportResult', outcome: {status: 'failure', error: {code: 'storage_error', message}}});
    const accepted = failure('a'.repeat(MAX_ERROR_BYTES));
    expect(validateResponse(accepted)).toBeUndefined();
    expect(errorCode(() => encodeResponse(failure('汉'.repeat(Math.floor(MAX_ERROR_BYTES / 3) + 1))))).toBe('ErrorBudget');
    const encoded = text(encodeResponse(failure('稿件路径无效')));
    expect(encoded).toContain('"code":"storage_error"');
    expect(errorCode(() => decodeResponse(bytes(encoded.trimEnd().replace('storage_error', 'plugin_host_timeout'))))).toBe('InvalidFrame');
  });

  test('retains original bounded preview policy and permissive source-relative grammar', () => {
    expect(validateResponse(success(10_000n, 512n * 1024n * 1024n, ['a/./b.tex']))).toBeUndefined();
    for (const output of [success(10_001n), success(2n, 512n * 1024n * 1024n + 1n),
      success(0n), success(2n, 41n, ['../a']), success(2n, 41n, ['a/CON.tex'])]) {
      expect(errorCode(() => validateResponse(output))).toBe('InvalidPreview');
    }
    const output = responseForRequest(request(), {kind: 'initialized', capability: 'wrong', version: 1});
    expect(errorCode(() => validateResponse(output))).toBe('InvalidEnvelope');
  });

  test.each(golden.previewNumbers)('preserves Serde u64 lexical input $number', (entry) => {
    const raw = text(encodeResponse(success(0n, 0n, []))).trimEnd().replace('"fileCount":0', `"fileCount":${entry.number}`);
    const code = errorCode(() => decodeResponse(bytes(raw)));
    expect(code === 'InvalidFrame').toBe(!entry.accepted);
  });

  test('explicit integer adapter accepts safe legacy input without accepting rounded numbers', () => {
    const output = responseForRequest(request(), {kind: 'previewImportResult', outcome: {status: 'success',
      preview: {fileCount: 2n, byteSize: 41n, rootCandidates: []}}});
    const body = output.body;
    if (body.kind !== 'previewImportResult' || body.outcome.status !== 'success') throw new Error('fixture');
    const preview = body.outcome.preview;
    const encode = (fileCount: number | bigint | string) => encodeResponse({...output,
      body: {...body, outcome: {status: 'success', preview: {...preview, fileCount}}}});
    expect(text(encode(2))).toContain('"fileCount":2');
    expect(text(encode('2'))).toContain('"fileCount":2');
    expect(() => encode(9_007_199_254_740_992)).toThrow('integer must be lossless');
  });
});
