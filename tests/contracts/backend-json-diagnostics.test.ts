import {expect, test} from 'vitest';
import {decodeJsonValue, jsonErrorDiagnostic, JsonWireError} from '@research-assistant/workbench-backend-sdk/json-wire';
import {defineSerde, SerdeError} from '@research-assistant/workbench-backend-sdk/serde';

const bytes = (text: string) => new TextEncoder().encode(text);

function failure(operation: () => unknown): unknown {
  try {operation();} catch (error) {return error;}
  throw new Error('expected codec failure');
}

test('JSON EOF and syntax retain byte locations without input or parser messages', () => {
  for (const [text, diagnostic] of [
    ['', {category: 'eof', line: 1, column: 0}],
    ['{', {category: 'eof', line: 1, column: 1}],
    ['{\n  "private":', {category: 'eof', line: 2, column: 12}],
    ['[true, @]', {category: 'syntax', line: 1, column: 8}],
    ['{} {}', {category: 'syntax', line: 1, column: 4}],
    ['truX', {category: 'syntax', line: 1, column: 4}],
    ['faX', {category: 'syntax', line: 1, column: 3}],
    ['tru', {category: 'eof', line: 1, column: 3}],
    ['1e400', {category: 'syntax', line: 1, column: 5}],
    ['1e', {category: 'eof', line: 1, column: 2}],
  ] as const) {
    const error = failure(() => decodeJsonValue(bytes(text)));
    expect(error).toBeInstanceOf(JsonWireError);
    expect(jsonErrorDiagnostic(error)).toEqual(diagnostic);
    expect(String(error)).toBe('JsonWireError: invalid JSON wire value');
    expect(JSON.stringify(error)).not.toContain('private');
    expect(error).not.toHaveProperty('cause');
  }
});

test('Serde preserves parser category and a nested scalar type failure location', () => {
  const codec = defineSerde<{rows: {count: bigint}[]}>({kind: 'struct', denyUnknown: false, fields: {
    rows: {shape: {kind: 'array', item: {kind: 'struct', denyUnknown: false, fields: {
      count: {shape: {kind: 'u64'}},
    }}}},
  }});
  for (const [text, category, line, column] of [
    ['{', 'eof', 1, 1],
    ['{}', 'data', 1, 2],
    ['{\n"rows":[{"count":"私密"}]}', 'data', 2, 25],
  ] as const) {
    const error = failure(() => codec.decode(bytes(text)));
    expect(error).toBeInstanceOf(SerdeError);
    expect(jsonErrorDiagnostic(error)).toEqual({category, line, column});
    expect(String(error)).toBe('SerdeError: invalid serialized contract value');
    expect(JSON.stringify(error)).not.toMatch(/rows|count|私密/);
  }
});

test('duplicate declared keys report the second key and valid JSON stays unchanged', () => {
  const codec = defineSerde<{count: bigint}>({kind: 'struct', denyUnknown: false, fields: {
    count: {shape: {kind: 'u64'}},
  }});
  const error = failure(() => codec.decode(bytes('{"count":1,"count":2}')));
  expect(jsonErrorDiagnostic(error)).toEqual({category: 'data', line: 1, column: 18});
  const third = failure(() => codec.decode(bytes('{"count":1,"count":2,"count":3}')));
  expect(jsonErrorDiagnostic(third)).toEqual({category: 'data', line: 1, column: 18});
  expect(codec.decode(bytes('{"count":18446744073709551615}'))).toEqual({count: 18446744073709551615n});
});

test('root primitive, sequence and scalar wrappers retain the same source position', () => {
  for (const shape of [{kind: 'u64'}, {kind: 'option', item: {kind: 'u64'}},
    {kind: 'ref', resolve: () => ({kind: 'u64'} as const)}] as const) {
    const error = failure(() => defineSerde(shape).decode(bytes('"私密"')));
    expect(jsonErrorDiagnostic(error)).toEqual({category: 'data', line: 1, column: 8});
  }
  const sequence = defineSerde({kind: 'struct', denyUnknown: false, fields: {
    count: {shape: {kind: 'u64'}},
  }});
  expect(jsonErrorDiagnostic(failure(() => sequence.decode(bytes('["私密"]')))))
    .toEqual({category: 'data', line: 1, column: 9});
});

test('diagnostic extraction never treats arbitrary error properties as trusted metadata', () => {
  const unknown = Object.assign(new Error('private source fragment'), {
    category: 'syntax', line: 9, column: 42,
  });
  expect(() => jsonErrorDiagnostic(unknown)).toThrow(unknown);
  expect(jsonErrorDiagnostic(new SerdeError())).toEqual({category: 'data', line: 0, column: 0});
});
