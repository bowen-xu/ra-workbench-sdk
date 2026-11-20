import {expect, test} from 'vitest';
import {decodeJsonValue, jsonErrorDiagnostic} from '@research-assistant/workbench-backend-sdk/json-wire';
import {defineSerde, readShape, SerdeError, writeShape} from '@research-assistant/workbench-backend-sdk/serde';
import {NoteDocumentSerde} from '@research-assistant/workbench-backend-sdk/note-document';

test('typed deserialization accepts the same decoded Value categories as byte input', () => {
  const codec = defineSerde({kind: 'struct', denyUnknown: true, fields: {
    low: {shape: {kind: 'i64'}}, high: {shape: {kind: 'u64'}}, count: {shape: {kind: 'u32'}},
    ratio: {shape: {kind: 'f64'}}, payload: {shape: {kind: 'json'}},
  }});
  const bytes = new TextEncoder().encode('{"low":-9223372036854775808,"high":18446744073709551615,"count":42,"ratio":-0.0,"payload":{"items":[1,1.0,null]}}');
  const value = decodeJsonValue(bytes);
  expect(readShape(codec.shape, value)).toEqual(codec.decode(bytes));
  expect(readShape(codec.shape, writeShape(codec.shape, codec.decode(bytes)))).toEqual(codec.decode(bytes));
});

test('decoded note documents support the original from_value boundary without re-encoding', () => {
  const bytes = new TextEncoder().encode('{"schemaVersion":1,"pageId":"page","title":null,"blocks":[{"id":"paragraph","type":"paragraph","props":{"width":273.5},"content":{"kind":"inline","items":[{"type":"text","text":"synthetic","styles":[]}]},"children":[]}]}');
  expect(readShape(NoteDocumentSerde.shape, decodeJsonValue(bytes))).toEqual(NoteDocumentSerde.decode(bytes));
});

test('Value deserialization retains integer versus float checks and bounded numeric ranges', () => {
  for (const kind of ['u8', 'u16', 'u32', 'u64', 'i32', 'i64', 'usize'] as const) {
    for (const invalid of [1, -0, NaN, Infinity, '1', true]) {
      expect(() => readShape({kind}, invalid)).toThrow(SerdeError);
    }
  }
  expect(readShape({kind: 'f64'}, 18446744073709551615n)).toBe(Number(18446744073709551615n));
  expect(Object.is(readShape({kind: 'f64'}, -0), -0)).toBe(true);
  // Original direct u64 -> f32 conversion avoids double rounding through f64.
  expect(readShape({kind: 'f32'}, 9223372586610589697n)).toBe(9223373136366403584);
  for (const [kind, invalid] of [['u8', 256n], ['u16', 65536n], ['u32', 4294967296n],
    ['i32', 2147483648n], ['u64', -1n], ['i64', 9223372036854775808n]] as const) {
    expect(() => readShape({kind}, invalid)).toThrow(SerdeError);
  }
  let error: unknown;
  try {readShape({kind: 'u64'}, 1);} catch (cause) {error = cause;}
  expect(jsonErrorDiagnostic(error)).toEqual({category: 'data', line: 0, column: 0});
});
