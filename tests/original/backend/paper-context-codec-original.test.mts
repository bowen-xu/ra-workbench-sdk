/** Complete original binary cases whose prior direct tests omitted explicit integer or Debug privacy assertions. */
import {inspect} from 'node:util';
import {expect, test} from 'vitest';
import * as wire from '@research-assistant/workbench-backend-sdk/paper-context-wire';
import {defineSerde, type Serde} from '@research-assistant/workbench-backend-sdk/serde';
import type {JsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';
import {object, array} from './fixture.mts';
const valueCodec = defineSerde<JsonValue>({kind: 'json'});
function bits(value: number): bigint {const view = new DataView(new ArrayBuffer(8)); view.setFloat64(0, value, false); return view.getBigUint64(0, false);}
function failure<T>(encoded: string, codec: Serde<T>): wire.PaperContextCodecError {try {wire.decodePayload(encoded, codec);} catch (cause) {expect(cause).toBeInstanceOf(wire.PaperContextCodecError); if (!(cause instanceof wire.PaperContextCodecError)) throw cause; return cause;} throw new Error('original binary payload unexpectedly accepted');}
test('typed_float_bits_and_dynamic_json_values_survive_both_binary_directions', () => {
  const floats = [0.09090909090909091, 2.0149999999999998e-10, -0.0, 2.2250738585072014e-308, Number.MIN_VALUE, Number.MAX_VALUE, -Number.MAX_VALUE], floatCodec = defineSerde<readonly number[]>({kind: 'array', item: {kind: 'f64'}}), restoredFloats = wire.decodePayload(wire.encodePayload(floats, floatCodec), floatCodec); expect(restoredFloats.map(bits)).toEqual(floats.map(bits));
  const value = {integers: [-9223372036854775808n, 9223372036854775807n, 18446744073709551615n, 0n], floats, text: 'Unicode 汉字 α🧪\n\0', table: {z: [true, false, null], a: {nested: [1n, '原文']}}}, restored = object(wire.decodePayload(wire.encodePayload(value, valueCodec), valueCodec)); expect(restored).toEqual(value);
  for (const [index, original] of value.floats.entries()) {const back = array(restored.floats)[index]; if (typeof back !== 'number') throw new Error('original dynamic float lost its f64 type'); expect(bits(back)).toBe(bits(original));} expect(array(restored.integers)[0]).toBe(-9223372036854775808n); expect(array(restored.integers)[2]).toBe(18446744073709551615n);
});
test('absent_payload_bad_base64_truncation_syntax_type_and_exact_eof_have_safe_closed_errors', () => {
  const empty = failure('', valueCodec); expect(empty.kind).toBe('Truncated'); expect(empty.offset).toBe(0); expect(failure('PRIVATE_BODY_%', valueCodec).kind).toBe('Base64');
  for (const [bytes, expected] of [[[0x1b, 0], 'Truncated'], [[0xff], 'Semantic'], [[0x1c], 'Syntax'], [[0x61, 0xff], 'Syntax'], [[0xf6, 0xf6], 'Trailing'], [[0xf6, 0xff], 'Trailing']] as const) {const error = failure(Buffer.from(bytes).toString('base64'), valueCodec); expect(error.kind).toBe(expected); if (expected !== 'Semantic') expect(error.offset).not.toBeNull();}
  const emptyCodec = defineSerde<Record<string, never>>({kind: 'struct', denyUnknown: true, fields: {}}), error = failure(wire.encodePayload({PRIVATE_FIELD_497: 'PRIVATE_BODY_497'}, valueCodec), emptyCodec); expect(error.kind).toBe('Semantic'); for (const diagnostic of [String(error), inspect(error)]) expect(diagnostic.includes('PRIVATE_')).toBe(false); expect(failure(wire.encodePayload('PRIVATE_BODY_497', valueCodec), defineSerde<bigint>({kind: 'u64'})).kind).toBe('Semantic');
});
test('visitor_and_serializer_private_messages_never_escape_the_codec', () => {
  // Original custom Serialize and Deserialize bodies both reject with the same private sentinel.
  const codec = defineSerde<null>({kind: 'custom', read() {throw new Error('PRIVATE_BODY_497');}, write() {throw new Error('PRIVATE_BODY_497');}}); let encoded: wire.PaperContextCodecError;
  try {wire.encodePayload(null, codec); throw new Error('original serialize fixture unexpectedly succeeded');} catch (cause) {expect(cause).toBeInstanceOf(wire.PaperContextCodecError); if (!(cause instanceof wire.PaperContextCodecError)) throw cause; encoded = cause;}
  const decoded = failure(wire.encodePayload(0n, valueCodec), codec); expect(encoded.kind).toBe('Encode'); expect(decoded.kind).toBe('Semantic'); for (const error of [encoded, decoded]) {expect(String(error).includes('PRIVATE_')).toBe(false); expect(inspect(error).includes('PRIVATE_')).toBe(false);}
});
