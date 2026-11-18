import {expect, test} from 'vitest';
import {decodeJsonValue, encodePrettyJsonValue, JsonWireError} from '@research-assistant/workbench-backend-sdk/json-wire';

const text = (bytes: Uint8Array) => new TextDecoder().decode(bytes);

test('pretty output retains original indentation, empty containers and no trailing newline', () => {
  expect(text(encodePrettyJsonValue({empty: {}, values: [[], {ready: true, none: null}]}))).toBe(
    '{\n  "empty": {},\n  "values": [\n    [],\n    {\n      "ready": true,\n      "none": null\n    }\n  ]\n}');
  for (const value of [{}, [], null, true, 'scalar']) {
    expect(decodeJsonValue(encodePrettyJsonValue(value))).toEqual(value);
  }
});

test('formatting never parses wide integers or punctuation inside strings', () => {
  const value = {integer: 18446744073709551615n, float: -0, text: '中文 😀 ",:{}[]\\\n'};
  const output = text(encodePrettyJsonValue(value));
  expect(output).toBe('{\n  "integer": 18446744073709551615,\n  "float": -0.0,\n  "text": "中文 😀 \\",:{}[]\\\\\\n"\n}');
  expect(decodeJsonValue(encodePrettyJsonValue(value))).toEqual(value);
});

test('pretty output uses the same canonical key option and shared invalid-value diagnostics', () => {
  expect(text(encodePrettyJsonValue({z: 2n, a: 1n}, {sortKeys: true}))).toBe('{\n  "a": 1,\n  "z": 2\n}');
  expect(() => encodePrettyJsonValue({invalid: NaN})).toThrow(JsonWireError);
});
