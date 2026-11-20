import {expect, test} from 'vitest';
import {decodeJsonValue, encodeJsonValue, isJsonObject, type JsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';
import {isJsonObject as sameProducer, jsonField} from '@research-assistant/workbench-backend-sdk/rust-values';

test('public object access preserves decoded wide integers, identity and field absence', () => {
  const source = '{"revision":18446744073709551615,"none":null,"__proto__":{"value":1}}';
  const value = decodeJsonValue(new TextEncoder().encode(source));
  if (!isJsonObject(value)) throw new Error('decoded object expected');
  expect(isJsonObject).toBe(sameProducer);
  expect(value.revision).toBe(18446744073709551615n);
  expect(value.none).toBeNull();
  expect(value.missing).toBeUndefined();
  expect(jsonField(value, 'missing')).toBeNull();
  expect(Object.hasOwn(value, '__proto__')).toBe(true);
  const before = encodeJsonValue(value);
  Object.freeze(value);
  expect(isJsonObject(value)).toBe(true);
  expect(encodeJsonValue(value)).toEqual(before);
  expect(Object.getPrototypeOf(value)).toBe(Object.prototype);
});

test('readonly arrays, absent fields and JSON scalars remain outside object access', () => {
  const values: readonly (JsonValue | undefined)[] = [undefined, null, false, true, 1n, 1, 'object', Object.freeze([]), Object.freeze([{}])];
  for (const value of values) expect(isJsonObject(value)).toBe(false);
  const object: JsonValue = Object.assign(Object.create(null), {revision: 1n});
  expect(isJsonObject(object)).toBe(true);
});
