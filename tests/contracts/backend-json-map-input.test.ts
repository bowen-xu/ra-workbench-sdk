import {expect, test} from 'vitest';
import {decodeJsonValue, encodeCanonicalJsonValue, encodeJsonValue, encodePrettyJsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';
import type {JsonEncodeValue, JsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';

test('encoding keeps numeric string map keys in insertion order while decoding returns objects', () => {
  const value: JsonEncodeValue = new Map<string, JsonEncodeValue>([['10', 10n], ['2', 2n], ['1', new Map([['b', 2n], ['a', 1n]])]]);
  const bytes = encodeJsonValue(value);
  expect(new TextDecoder().decode(bytes)).toBe('{"10":10,"2":2,"1":{"b":2,"a":1}}');
  const decoded: JsonValue = decodeJsonValue(bytes);
  expect(decoded).toEqual({'10': 10n, '2': 2n, '1': {b: 2n, a: 1n}});
  expect(decoded).not.toBeInstanceOf(Map);
});

test('canonical and pretty map encoders retain their existing ordering rules', () => {
  const value: JsonEncodeValue = {nested: [new Map([['2', 2n], ['10', 10n]])]};
  expect(new TextDecoder().decode(encodeCanonicalJsonValue(value))).toBe('{"nested":[{"10":10,"2":2}]}');
  expect(new TextDecoder().decode(encodePrettyJsonValue(value))).toBe('{\n  "nested": [\n    {\n      "2": 2,\n      "10": 10\n    }\n  ]\n}');
});
