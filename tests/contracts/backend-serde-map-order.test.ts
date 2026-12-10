import {expect, test} from 'vitest';
import {defineSerde, writeShape} from '@research-assistant/workbench-backend-sdk/serde';
import type {Shape} from '@research-assistant/workbench-backend-sdk/serde';
import {encodeJsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';
import type {JsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';

const map: Shape = {kind: 'map', item: {kind: 'string'}};
const codec = defineSerde<Record<string, string>>(map);
const text = (bytes: Uint8Array) => new TextDecoder().decode(bytes);

test('typed string maps serialize integer-style keys in original BTreeMap order', () => {
  const value = {'2': 'two', '10': 'ten'};
  expect(text(codec.encode(value))).toBe('{"10":"ten","2":"two"}');
  expect(codec.decode(codec.encode(value))).toEqual(value);
  const projected = writeShape(map, value);
  expect(projected).toEqual(value);
  expect(projected).not.toBeInstanceOf(Map);
  expect(text(encodeJsonValue(projected))).toBe('{"10":"ten","2":"two"}');
});

test('nested maps retain lexical Unicode ordering and surrounding struct field order', () => {
  const shape: Shape = {kind: 'struct', denyUnknown: true, fields: {
    z: {shape: {kind: 'array', item: {kind: 'map', item: map}}}, a: {shape: {kind: 'bool'}},
  }};
  const nested = defineSerde<{z: Record<string, Record<string, string>>[]; a: boolean}>(shape);
  const value = {z: [{'2': {'2': 'two', '10': 'ten'}, '10': {'\u{10000}': 'non-BMP', '\uffff': 'BMP', '__proto__': 'ignored by literal'}}], a: true};
  Object.defineProperty(value.z[0]!['10']!, '__proto__', {value: 'own key', enumerable: true});
  const wire = text(nested.encode(value));
  expect(wire).toBe('{"z":[{"10":{"__proto__":"own key","\uffff":"BMP","\u{10000}":"non-BMP"},"2":{"10":"ten","2":"two"}}],"a":true}');
  expect(nested.decode(nested.encode(value))).toEqual(value);
  expect(Object.getPrototypeOf(nested.decode(nested.encode(value)).z[0]!['10']!)).toBe(Object.prototype);
});

test('serde_json Value fields sort nested maps while retaining surrounding struct order and number kinds', () => {
  const valueCodec = defineSerde<{z: JsonValue; a: boolean}>({kind: 'struct', denyUnknown: false, fields: {
    z: {shape: {kind: 'json'}}, a: {shape: {kind: 'bool'}},
  }});
  const nested: JsonValue = {'2': [{z: 1, a: 18446744073709551615n}], '10': {'\u{10000}': 'non-BMP', '\uffff': 'BMP'}};
  const before = Object.keys(nested);
  expect(text(valueCodec.encode({z: nested, a: true}))).toBe('{"z":{"10":{"\uffff":"BMP","\u{10000}":"non-BMP"},"2":[{"a":18446744073709551615,"z":1.0}]},"a":true}');
  expect(Object.keys(nested)).toEqual(before);
  expect(valueCodec.decode(valueCodec.encode({z: nested, a: true}))).toEqual({z: nested, a: true});
});

test('optional serde_json Values retain the same nested map order and null representation', () => {
  const optional = defineSerde<null | {some: JsonValue}>({kind: 'jsonOption', binaryTagged: true});
  expect(text(optional.encode({some: {'2': 'two', '10': 'ten'}}))).toBe('{"10":"ten","2":"two"}');
  expect(text(optional.encode(null))).toBe('null');
  expect(text(optional.encode({some: null}))).toBe('null');
});
