/** Original trace protocol request/decide_request/payload and catalog request/response helpers. */
import {expect} from 'vitest';
import * as p from '@research-assistant/workbench-backend-sdk/literature-trace-protocol';
import type {CatalogOperation} from '@research-assistant/workbench-backend-sdk/catalog';
import {encodeJsonValue, type JsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';
export function request(body: p.RequestBody): p.Request {return {protocolVersion: p.PROTOCOL_VERSION, pluginId: p.PLUGIN_ID, packageKey: 'a'.repeat(64), instanceId: '8cbfd428-3ac1-4bce-b4f6-d41f31063d8e', requestId: '590c18c0-52f2-4905-8e39-23e082778384', body};}
export function decideRequest(): p.Request {const original = request({kind: 'initialize'}); return {...original, body: {kind: 'decideNoteTrace', snapshot: p.snapshotForRequest(original, 42n, 'b'.repeat(64))}};}
export const payload = (value: JsonValue): Uint8Array => encodeJsonValue(value);
export function catalogRequest(operation: CatalogOperation): p.Request {const original = request({kind: 'initialize'}); return {...original, body: {kind: 'catalog', operation, snapshot: p.catalogInputReference(original, 42n, 'b'.repeat(64))}};}
export function catalogResponse(request_: p.Request): p.Response {return p.responseForRequest(request_, {kind: 'catalogResult', payload: p.catalogResultReference(request_, 43n, 'c'.repeat(64))});}
export function rejected(action: () => unknown, code: p.ProtocolError['code']): void {try {action(); throw new Error('original trace protocol unexpectedly accepted');} catch (cause) {expect(cause).toBeInstanceOf(p.ProtocolError); if (!(cause instanceof p.ProtocolError)) throw cause; expect(cause.code).toBe(code);}}
export const ORIGINAL_TRACE_BYTES = '{"protocolVersion":2,"pluginId":"literature_library","packageKey":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","instanceId":"8cbfd428-3ac1-4bce-b4f6-d41f31063d8e","requestId":"590c18c0-52f2-4905-8e39-23e082778384","body":{"kind":"decideNoteTrace","snapshot":{"relativeHandle":"note-trace-590c18c0-52f2-4905-8e39-23e082778384.json","byteSize":42,"sha256":"bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb","packageKey":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","instanceId":"8cbfd428-3ac1-4bce-b4f6-d41f31063d8e","requestId":"590c18c0-52f2-4905-8e39-23e082778384"}}}\n';
