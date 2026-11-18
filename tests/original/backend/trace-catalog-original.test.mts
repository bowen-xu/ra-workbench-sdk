/** All eight original literature_trace_protocol/tests/catalog_tests.rs cases. */
import {expect, test} from 'vitest';
import * as p from '@research-assistant/workbench-backend-sdk/literature-trace-protocol';
import type {CatalogOperation} from '@research-assistant/workbench-backend-sdk/catalog';
import type {JsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';
import {toValue, object, decodeJsonValue} from './fixture.mts';
import {catalogRequest, catalogResponse, decideRequest, payload, rejected, ORIGINAL_TRACE_BYTES} from './trace-protocol-original-fixture.mts';
test('catalog_operations_use_exact_request_and_response_shapes', () => {
  for (const operation of ['plan', 'select', 'project', 'selectUnreviewedFields', 'validateEditableTemplate', 'prepareTrashCleanup', 'preparePdfImportHeader', 'decodePdfImportCandidate', 'prepareLiteratureAttachment', 'prepareReferenceRecord', 'prepareDuplicateUndo'] satisfies CatalogOperation[]) {
    const input = catalogRequest(operation), encoded = p.encodeRequest(input); expect(encoded.at(-1)).toBe(10); expect(p.decodeRequest(encoded.slice(0, -1))).toEqual(input);
    expect(decodeJsonValue(encoded)).toEqual({protocolVersion: 2n, pluginId: 'literature_library', packageKey: 'a'.repeat(64), instanceId: input.instanceId, requestId: input.requestId, body: {kind: 'catalog', operation, snapshot: {relativeHandle: `catalog-input-${input.requestId}.json`, byteSize: 42n, sha256: 'b'.repeat(64), packageKey: 'a'.repeat(64), instanceId: input.instanceId, requestId: input.requestId}}});
    const response = catalogResponse(input), wire = p.encodeResponse(response); expect(wire.at(-1)).toBe(10); const decoded = p.decodeResponse(wire.slice(0, -1)); expect(decoded).toEqual(response); expect(() => p.validateResponseForRequest(decoded, input)).not.toThrow();
    expect(decodeJsonValue(wire)).toEqual({protocolVersion: 2n, pluginId: 'literature_library', packageKey: 'a'.repeat(64), instanceId: input.instanceId, requestId: input.requestId, body: {kind: 'catalogResult', payload: {relativeHandle: `catalog-result-${input.requestId}.json`, byteSize: 43n, sha256: 'c'.repeat(64), packageKey: 'a'.repeat(64), instanceId: input.instanceId, requestId: input.requestId}}});
  }
});
test('catalog_wire_rejects_unknown_fields_operations_and_authority', () => {
  const input = catalogRequest('plan'), original = object(toValue(p.RequestSerde, input)), mutations: readonly ((value: Record<string, JsonValue>) => void)[] = [v => {v.extra = true;}, v => {object(v.body).sql = 'private-sql';}, v => {object(v.body).operation = 'execute';}, v => {object(v.body).operation = null;}, v => {object(object(v.body).snapshot).path = 'private-path';}]; for (const mutate of mutations) {const value = structuredClone(original); mutate(value); rejected(() => p.decodeRequest(payload(value)), 'InvalidFrame');}
  const missing = structuredClone(original); delete object(missing.body).operation; rejected(() => p.decodeRequest(payload(missing)), 'InvalidFrame');
  const response = object(toValue(p.ResponseSerde, catalogResponse(input))), responseMutations: readonly ((value: Record<string, JsonValue>) => void)[] = [v => {v.extra = true;}, v => {object(v.body).items = [];}, v => {object(v.body).operation = 'plan';}, v => {object(object(v.body).payload).sql = 'private-sql';}]; for (const mutate of responseMutations) {const value = structuredClone(response); mutate(value); rejected(() => p.decodeResponse(payload(value)), 'InvalidFrame');}
});
test('catalog_file_references_require_the_exact_direction_and_request_filename', () => {
  const input = catalogRequest('select'), originalRequest = object(toValue(p.RequestSerde, input)), originalResponse = object(toValue(p.ResponseSerde, catalogResponse(input)));
  for (const handle of ['../catalog-input.json', '/catalog-input.json', 'sub/catalog-input.json', 'catalog-input.json', p.snapshotHandle(input.requestId), p.catalogInputHandle('bc27daa2-3ef5-43b5-bc5b-e9ca02081b12'), p.catalogInputHandle(input.requestId) + '/extra']) {const value = structuredClone(originalRequest); object(object(value.body).snapshot).relativeHandle = handle; rejected(() => p.decodeRequest(payload(value)), 'InvalidSnapshot');}
  {const value = structuredClone(originalRequest); object(object(value.body).snapshot).relativeHandle = p.catalogResultHandle(input.requestId); rejected(() => p.decodeRequest(payload(value)), 'InvalidSnapshot');}
  for (const handle of ['../catalog-result.json', 'catalog-result.json', p.snapshotHandle(input.requestId), p.catalogInputHandle(input.requestId), p.catalogResultHandle('bc27daa2-3ef5-43b5-bc5b-e9ca02081b12')]) {const value = structuredClone(originalResponse); object(object(value.body).payload).relativeHandle = handle; rejected(() => p.decodeResponse(payload(value)), 'InvalidSnapshot');}
});
test('catalog_reference_rejects_invalid_hash_size_and_embedded_identity', () => {
  const input = catalogRequest('project'), originals = [[object(toValue(p.RequestSerde, input)), 'snapshot', false], [object(toValue(p.ResponseSerde, catalogResponse(input))), 'payload', true]] as const;
  for (const [original, key, isResponse] of originals) {
    const decode = isResponse ? p.decodeResponse : p.decodeRequest;
    for (const [field, invalid] of [['byteSize', 0n], ['sha256', ''], ['sha256', 'b'.repeat(63)], ['sha256', 'b'.repeat(65)], ['sha256', 'B'.repeat(64)], ['sha256', 'g'.repeat(64)], ['packageKey', 'd'.repeat(64)], ['instanceId', 'bc27daa2-3ef5-43b5-bc5b-e9ca02081b12'], ['requestId', 'bc27daa2-3ef5-43b5-bc5b-e9ca02081b12']] satisfies [string, JsonValue][]) {const value = structuredClone(original); object(object(value.body)[key])[field] = invalid; rejected(() => decode(payload(value)), 'InvalidSnapshot');}
    for (const invalid of [-1n, 1.5, '42', null]) {const value = structuredClone(original); object(object(value.body)[key]).byteSize = invalid; rejected(() => decode(payload(value)), 'InvalidFrame');}
    const value = structuredClone(original); object(object(value.body)[key]).byteSize = 18446744073709551615n; expect(() => decode(payload(value))).not.toThrow();
  }
});
test('catalog_replies_require_matching_identity_and_cannot_replace_trace_replies', () => {
  const input = catalogRequest('plan'), original = catalogResponse(input);
  for (const field of ['packageKey', 'instanceId', 'requestId']) {const value = object(toValue(p.ResponseSerde, original)); value[field] = field === 'packageKey' ? 'd'.repeat(64) : 'bc27daa2-3ef5-43b5-bc5b-e9ca02081b12'; object(object(value.body).payload)[field] = value[field]; if (field === 'requestId') {const id = value[field]; if (typeof id !== 'string') throw new Error('original request ID is string'); object(object(value.body).payload).relativeHandle = p.catalogResultHandle(id);} const response = p.decodeResponse(payload(value)); rejected(() => p.validateResponseForRequest(response, input), 'ResponseMismatch');}
  const trace = decideRequest(), response = p.responseForRequest(input, {kind: 'noteTraceDecision', decision: {status: 'rejected', reason: 'not_found'}}); rejected(() => p.validateResponseForRequest(response, input), 'ResponseMismatch'); rejected(() => p.validateResponseForRequest(original, trace), 'ResponseMismatch');
});
test('adding_catalog_preserves_the_original_trace_request_bytes', () => {
  const input = decideRequest(); expect(Buffer.from(p.encodeRequest(input))).toEqual(Buffer.from(ORIGINAL_TRACE_BYTES)); expect(p.decodeRequest(Buffer.from(ORIGINAL_TRACE_BYTES).subarray(0, -1))).toEqual(input);
});
test('duplicate_merge_preparation_uses_the_original_catalog_identity_contract', () => {
  const input = catalogRequest('prepareDuplicateMerge'), encoded = p.encodeRequest(input); expect(object(object(decodeJsonValue(encoded)).body).operation).toBe('prepareDuplicateMerge'); expect(p.decodeRequest(encoded.slice(0, -1))).toEqual(input);
  const response = catalogResponse(input), wire = p.encodeResponse(response), decoded = p.decodeResponse(wire.slice(0, -1)); expect(decoded).toEqual(response); expect(() => p.validateResponseForRequest(decoded, input)).not.toThrow(); if (response.body.kind !== 'catalogResult') throw new Error('unreachable original catalog result'); const requestId = 'bc27daa2-3ef5-43b5-bc5b-e9ca02081b12', wrong = {...response, requestId, body: {...response.body, payload: {...response.body.payload, requestId, relativeHandle: p.catalogResultHandle(requestId)}}}; rejected(() => p.validateResponseForRequest(wrong, input), 'ResponseMismatch');
});
test('literature_lifecycle_preparation_uses_the_existing_v2_catalog_identity_contract', () => {
  const input = catalogRequest('prepareLiteratureLifecycle'), encoded = p.encodeRequest(input); expect(object(object(decodeJsonValue(encoded)).body).operation).toBe('prepareLiteratureLifecycle'); expect(p.decodeRequest(encoded.slice(0, -1))).toEqual(input);
  const response = catalogResponse(input), wire = p.encodeResponse(response), decoded = p.decodeResponse(wire.slice(0, -1)); expect(decoded).toEqual(response); expect(() => p.validateResponseForRequest(decoded, input)).not.toThrow(); if (response.body.kind !== 'catalogResult') throw new Error('unreachable original catalog result'); const requestId = 'bc27daa2-3ef5-43b5-bc5b-e9ca02081b12', wrong = {...response, requestId, body: {...response.body, payload: {...response.body.payload, requestId, relativeHandle: p.catalogResultHandle(requestId)}}}; rejected(() => p.validateResponseForRequest(wrong, input), 'ResponseMismatch'); const wrongKind = object(toValue(p.RequestSerde, input)); object(wrongKind.body).operation = 'executeLifecycleSql'; rejected(() => p.decodeRequest(payload(wrongKind)), 'InvalidFrame');
});
