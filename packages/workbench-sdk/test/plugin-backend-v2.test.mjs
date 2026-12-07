import assert from 'node:assert/strict';
import {test} from 'node:test';
import {encodeFrame, decodeBackendMessage, decodeHostMessage, serveBackend, FrameReader, PluginBackendProtocolError, MAX_PLUGIN_BACKEND_FRAME_BYTES} from '../../workbench-backend-sdk/lib/plugin-backend.js';

const decodeHost = (frame, version) => decodeHostMessage(frame.subarray(0, -1), version);
const decodeBackend = (frame, version) => decodeBackendMessage(frame.subarray(0, -1), version);
const utf8 = value => new TextEncoder().encode(value);

test('v1 remains the default bytes and plain JSON semantics', () => {
  const message = {type: 'operation', id: 'r', operation: 'read', access: 'read', payload: {n: 1, zero: -0}};
  const frame = encodeFrame(message);
  assert.equal(new TextDecoder().decode(frame), '{"type":"operation","id":"r","operation":"read","access":"read","payload":{"n":1,"zero":0}}\n');
  assert.deepEqual(frame, encodeFrame(message, 1));
  assert.deepEqual(decodeHost(frame), {...message, payload: {n: 1, zero: 0}});
  assert.throws(() => encodeFrame({...message, payload: {n: 9007199254740993n}}), /plugin_backend_value_unsafe/);
});

test('v2 preserves nested exact JSON numbers and ordinary control fields', () => {
  const payload = {nested: [9007199254740993n, -(2n ** 63n), (2n ** 64n) - 1n, -0, 1, 1n, null, {false: false}]};
  for (const message of [
    {type: 'operation', id: 'r', operation: 'read', access: 'read', payload},
    {type: 'participantResult', id: 'r', sequence: 17, result: payload},
  ]) assert.deepEqual(decodeHost(encodeFrame(message, 2), 2), message);
  for (const message of [
    {type: 'complete', id: 'r', result: payload},
    {type: 'participant', id: 'r', sequence: 2, participant: 'core.example', action: 'read', payload},
    {type: 'fail', id: 'r', error: {code: 'example', message: 'failure', details: payload}},
  ]) assert.deepEqual(decodeBackend(encodeFrame(message, 2), 2), message);
  const frame = encodeFrame({type: 'operation', id: 'r', operation: 'x', access: 'read', payload: {a: 1, b: 1n, zero: -0}}, 2);
  const text = new TextDecoder().decode(frame);
  assert.match(text, /"a":1\.0/); assert.match(text, /"b":1[,}]/); assert.match(text, /"zero":-0\.0/);
});

test('v2 SQL typed values retain integers, reals, blobs and controls', () => {
  const arguments_ = [{kind: 'integer', value: -(2n ** 63n)}, {kind: 'integer', value: (2n ** 63n) - 1n},
    {kind: 'real', value: -0}, {kind: 'blob', value: [0, 255]}, {kind: 'null', value: null}, {kind: 'text', value: '值'}];
  const execute = {type: 'execute', id: 'r', sequence: 0, statement: 's', arguments: arguments_};
  assert.deepEqual(decodeBackend(encodeFrame(execute, 2), 2), execute);
  const result = {type: 'result', id: 'r', sequence: 1, result: {kind: 'rows', value: {rows: [arguments_]}}};
  assert.deepEqual(decodeHost(encodeFrame(result, 2), 2), result);
  assert.deepEqual(decodeHost(encodeFrame({type: 'result', id: 'r', sequence: 2, result: {kind: 'affected', value: 3n}}, 2), 2), {type: 'result', id: 'r', sequence: 2, result: {kind: 'affected', value: 3n}});
});

test('both protocols reject malformed control fields and unknown keys', () => {
  for (const version of [1, 2]) for (const json of [
    '{"type":"ready","protocolVersion":9007199254740993}',
    '{"type":"ready","protocolVersion":-1}',
    '{"type":"ready","protocolVersion":1,"extra":true}',
    '{"type":"execute","id":"r","sequence":0,"statement":"s","arguments":[{"kind":"integer","value":"9223372036854775808"}]}',
  ]) assert.throws(() => decodeBackendMessage(utf8(json), version), PluginBackendProtocolError);
  assert.throws(() => encodeFrame({type: 'complete', id: 'r', result: Infinity}, 2), /plugin_backend_value_unsafe/);
  assert.throws(() => decodeBackendMessage(utf8('{'), 2), /plugin_backend_protocol_invalid/);
  assert.throws(() => decodeBackendMessage(new Uint8Array(MAX_PLUGIN_BACKEND_FRAME_BYTES), 2), /plugin_backend_frame_too_large/);
  assert.throws(() => encodeFrame({type: 'complete', id: 'r', result: 'x'.repeat(MAX_PLUGIN_BACKEND_FRAME_BYTES)}, 2), /plugin_backend_frame_too_large/);
});

test('backend serves only its explicit manifest protocol and propagates v2 values', async () => {
  const hello = {type: 'hello', protocolVersion: 2, pluginId: 'fixture', packageKey: 'key'};
  const operation = {type: 'operation', id: 'r', operation: 'echo', access: 'read', payload: {n: 9007199254740993n, z: -0}};
  async function* input() {yield encodeFrame(hello, 2); yield encodeFrame(operation, 2); yield encodeFrame({type: 'shutdown'}, 2);}
  const output = [];
  await serveBackend({echo: async ({payload}) => payload}, {input: input(), write: value => output.push(value)}, {protocolVersion: 2});
  assert.deepEqual(output.map(value => decodeBackend(value, 2)), [{type: 'ready', protocolVersion: 2}, {type: 'complete', id: 'r', result: operation.payload}]);
  async function* wrong() {yield encodeFrame(hello, 2);}
  await assert.rejects(serveBackend({}, {input: wrong(), write() {}}), /plugin_backend_hello_invalid/);
  async function* oldHello() {yield encodeFrame({...hello, protocolVersion: 1});}
  await assert.rejects(serveBackend({}, {input: oldHello(), write() {}}, {protocolVersion: 2}), /plugin_backend_hello_invalid/);
  assert.equal(new FrameReader().pending, false);
});
