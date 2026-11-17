import {expect, test} from 'vitest';
import {encodeJsonValue, decodeJsonValue, JsonWireError} from '@research-assistant/workbench-backend-sdk';

const text = (bytes: Uint8Array) => new TextDecoder().decode(bytes);
const bytes = (value: string) => new TextEncoder().encode(value);

test('generic codec retains full-width integers as original numeric JSON literals', () => {
  const value = {min: -(1n << 63n), max: (1n << 64n) - 1n, normal: 42n, text: '汉🧪\0'};
  const encoded = encodeJsonValue(value);
  expect(text(encoded)).toBe('{"min":-9223372036854775808,"max":18446744073709551615,"normal":42,"text":"汉🧪\\u0000"}');
  expect(decodeJsonValue(encoded)).toEqual(value);
});

test('generic codec keeps integer and float syntax distinct including signed zero', () => {
  const value = [0n, 0, -0, 1.0, .09090909090909091, 2.0149999999999998e-10, Number.MIN_VALUE, Number.MAX_VALUE];
  const encoded = encodeJsonValue(value);
  expect(text(encoded)).toContain('[0,0.0,-0.0,1.0,');
  const decoded = decodeJsonValue(encoded);
  expect(Array.isArray(decoded)).toBe(true);
  if (!Array.isArray(decoded)) throw new Error('fixture');
  for (let index = 0; index < value.length; index += 1) expect(Object.is(decoded[index], value[index])).toBe(true);
});

test('generic map keeps last duplicate value without changing the object prototype', () => {
  const value = decodeJsonValue(bytes('{"x":1,"x":2,"__proto__":{"hidden":true}}'));
  expect(value).toEqual({x: 2n, ['__proto__']: {hidden: true}});
  expect(Object.getPrototypeOf(value)).toBe(Object.prototype);
});

test('generic codec rejects malformed Unicode, trailing input and non-finite numbers safely', () => {
  for (const value of [Infinity, NaN, '\ud800']) expect(() => encodeJsonValue(value)).toThrow(JsonWireError);
  for (const value of ['"\\ud800"', '{}{}', '1e400', '{']) {
    expect(() => decodeJsonValue(bytes(value))).toThrowError('invalid JSON wire value');
  }
});
