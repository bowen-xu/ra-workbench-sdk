/** Shared Serde/JSON adapter over cborg's public tokenizer and encoder APIs. */
import {Token, Type} from 'cborg';
import type {TagDecodeControl} from 'cborg';
import {decode, encode, Tokenizer} from 'cborg/json';
import type {IntegerInput} from './integers.js';
import {toI64, toU64} from './integers.js';
import {compareUnicode} from './rust-values.js';
import {JsonSourceLocations, jsonEntryKeyLocation, knownJsonDiagnostic, retainJsonDiagnostic} from './json-diagnostic.js';
import type {JsonErrorDiagnostic} from './json-diagnostic.js';
import {encodeStringMap} from './serde-map.js';

const OBJECT_TAG = 60_000;
const objectEntries = new WeakMap<object, readonly (readonly [string, unknown])[]>();

/** Retain integer-vs-float syntax until the receiving Serde field is known. */
class JsonNumber {
  constructor(readonly value: number | bigint, readonly integer: boolean) {}
}

/** Shared token adapter for binary Serde; never exported by public JSON entry. */
export function retainedNumber(value: number | bigint, integer: boolean): unknown {
  return new JsonNumber(value, integer);
}

export function readJsonNumber(value: unknown): {value: number | bigint; integer: boolean} | undefined {
  if (value instanceof JsonNumber) return value;
  // serde_json::from_value visits the retained Number category directly. Public
  // JsonValue uses bigint for integers and number for floats, including 1.0.
  if (typeof value === 'bigint' && value >= -(1n << 63n) && value <= (1n << 64n) - 1n) return {value, integer: true};
  if (typeof value === 'number' && Number.isFinite(value)) return {value, integer: false};
  return undefined;
}

class TypedTokenizer extends Tokenizer {
  private pendingMap: Token | undefined;
  private range = {start: 0, end: 0};
  readonly locations = new JsonSourceLocations(this.data);

  override parseString(): Token {
    const start = this.pos();
    const token = super.parseString();
    this.range = {start, end: this.pos()};
    return token;
  }

  override parseValue(): Token {
    const start = this.pos();
    const token = super.parseValue();
    this.range = {start, end: this.pos()};
    return token;
  }

  override expect(expected: number[]): void {
    const start = this.pos();
    try {super.expect(expected);}
    catch {
      // cborg consumes a mismatching literal byte, whereas most syntax errors
      // leave the cursor on a peeked byte. Preserve that distinction.
      for (let index = 0; index < expected.length; index++) {
        if (start + index >= this.data.length) {
          throw new JsonWireError(this.locations.at(this.data.length, 'eof'));
        }
        if (this.data[start + index] !== expected[index]) {
          throw new JsonWireError(this.locations.at(start + index + 1, 'syntax'));
        }
      }
      throw new JsonWireError(this.locations.at(this.pos(), 'syntax'));
    }
  }

  override parseNumber(): Token {
    try {return super.parseNumber();}
    catch (error) {
      const incomplete = error instanceof Error && error.message.includes('unexpected token');
      const eof = incomplete && this.pos() >= this.data.length;
      const offset = incomplete && !eof ? this.pos() + 1 : this.pos();
      throw new JsonWireError(this.locations.at(offset, eof ? 'eof' : 'syntax'));
    }
  }

  override next(): Token {
    if (this.pendingMap !== undefined) {
      const pending = this.pendingMap;
      this.pendingMap = undefined;
      return pending;
    }
    const token = super.next();
    if (token.type === Type.break) {
      let end = this.pos();
      while ([9, 10, 13, 32].includes(this.data[end - 1] ?? -1)) end--;
      this.locations.close(end);
    } else {
      this.locations.token(token.type === Type.map ? 'map' : token.type === Type.array ? 'array' : 'scalar',
        token.value, this.range.start, this.range.end);
    }
    if (token.type === Type.map) {
      this.pendingMap = token;
      // The public tag decoder's entries() preserves duplicate map entries.
      // This is internal token adaptation; JSON bytes contain no CBOR tags.
      return new Token(Type.tag, OBJECT_TAG);
    }
    if (token.type === Type.uint || token.type === Type.negint || token.type === Type.float) {
      if (typeof token.value !== 'number' && typeof token.value !== 'bigint') throw new Error('invalid number');
      return new Token(token.type, new JsonNumber(token.value,
        token.type !== Type.float && !Object.is(token.value, -0)));
    }
    if (token.type === Type.string
      && typeof token.value === 'string' && /[\ud800-\udfff]/u.test(token.value)) {
      throw new JsonWireError(this.locations.at(this.range.end, 'syntax'));
    }
    return token;
  }
}

export function decodeSerdeJson(bytes: Uint8Array, onDecoded?: (location: JsonErrorDiagnostic | undefined) => void): unknown {
  const options = {allowBigInt: true, allowInfinity: false, rejectInvalidUtf8: true,
    tags: {[OBJECT_TAG]: decodeObject}};
  // cborg handles JSON syntax, UTF-8, duplicate keys and exact EOF. The adapter
  // retains numeric token kinds so `1.0` cannot silently become a Rust u64.
  const tokenizer = new TypedTokenizer(bytes, options);
  try {
    const value: unknown = decode(bytes, {...options, tokenizer});
    tokenizer.locations.bind(value);
    onDecoded?.(tokenizer.locations.rootLocation());
    return value;
  } catch (error) {
    const diagnostic = knownJsonDiagnostic(error);
    if (diagnostic !== undefined) throw new JsonWireError(diagnostic);
    // cborg's public cursor is a UTF-8 byte offset. Read only a fixed EOF marker
    // from its message; never retain or expose the message or any input excerpt.
    const eof = tokenizer.pos() >= bytes.length
      || error instanceof Error && /unexpected end of (?:input|string|unicode)/u.test(error.message);
    throw new JsonWireError(tokenizer.locations.at(eof ? bytes.length : tokenizer.pos() + 1, eof ? 'eof' : 'syntax'));
  }
}

export function decodeObject(decode: TagDecodeControl): object {
  const entries: [string, unknown][] = [];
  const value: Record<string, unknown> = {};
  for (const [key, item] of decode.entries()) {
    if (typeof key !== 'string') throw new Error('invalid object key');
    entries.push([key, item]);
    Object.defineProperty(value, key, {value: item, enumerable: true, configurable: true, writable: true});
  }
  objectEntries.set(value, entries);
  return value;
}

export function encodeTypedJson(value: unknown): Uint8Array<ArrayBuffer> {
  return encode(value, {mapSorter: () => 0, typeEncoders: {Object: encodeStringMap}});
}

/** Integers use BigInt; Number represents a floating-point JSON number. */
export type JsonValue = null | boolean | string | number | bigint
  | readonly JsonValue[] | {readonly [key: string]: JsonValue};

/** Encoding also accepts ordered string-key maps; decoding returns ordinary objects. */
export type JsonEncodeValue = null | boolean | string | number | bigint
  | readonly JsonEncodeValue[] | {readonly [key: string]: JsonEncodeValue}
  | ReadonlyMap<string, JsonEncodeValue>;

export class JsonWireError extends Error {
  readonly code = 'InvalidJson';
  constructor(diagnostic: JsonErrorDiagnostic = {category: 'data', line: 0, column: 0}) {
    super('invalid JSON wire value'); this.name = 'JsonWireError';
    retainJsonDiagnostic(this, diagnostic);
  }
}

/**
 * Encode ordinary JSON values using the shared codec. Integer fields must use
 * BigInt (including small integers); safe legacy Numbers are normalized by the
 * receiving DTO adapter. This retains -0 and float-versus-integer wire kinds.
 */
export interface EncodeJsonOptions {readonly sortKeys?: boolean}

export function encodeJsonValue(value: JsonEncodeValue, options: EncodeJsonOptions = {}): Uint8Array<ArrayBuffer> {
  try {
    return encode(value, {mapSorter: options.sortKeys ? compareMapKeys : () => 0, typeEncoders: {
      Object: encodeStringMap,
      number: (number: unknown) => {
        if (typeof number !== 'number' || !Number.isFinite(number)) throw new JsonWireError();
        return new Token(Type.float, Object.is(number, -0) ? '-0.0' : number);
      },
      string: (string: unknown) => {
        if (typeof string !== 'string' || /[\ud800-\udfff]/u.test(string)) throw new JsonWireError();
        return null;
      },
    }});
  } catch {throw new JsonWireError();}
}

/** Compare actual token keys so JavaScript integer-property enumeration cannot reorder them. */
export function encodeCanonicalJsonValue(value: JsonEncodeValue): Uint8Array<ArrayBuffer> {
  return encodeJsonValue(value, {sortKeys:true});
}

/** Original serde_json pretty layout, retaining the shared encoder's exact number and string bytes. */
export function encodePrettyJsonValue(value: JsonEncodeValue, options: EncodeJsonOptions = {}): Uint8Array<ArrayBuffer> {
  const text = new TextDecoder().decode(encodeJsonValue(value, options));
  const chunks: string[] = [];
  let start = 0, depth = 0, quoted = false, escaped = false;
  for (let index = 0; index < text.length; index++) {
    const character = text[index]!;
    if (quoted) {
      if (escaped) escaped = false;
      else if (character === '\\') escaped = true;
      else if (character === '"') quoted = false;
      continue;
    }
    if (character === '"') {quoted = true; continue;}
    if (character === '{' || character === '[') {
      chunks.push(text.slice(start, index + 1)); start = index + 1; depth++;
      if (text[index + 1] !== (character === '{' ? '}' : ']')) chunks.push('\n', '  '.repeat(depth));
    } else if (character === '}' || character === ']') {
      chunks.push(text.slice(start, index)); start = index + 1; depth--;
      if (text[index - 1] !== (character === '}' ? '{' : '[')) chunks.push('\n', '  '.repeat(depth));
      chunks.push(character);
    } else if (character === ',' || character === ':') {
      chunks.push(text.slice(start, index + 1)); start = index + 1;
      chunks.push(character === ':' ? ' ' : '\n' + '  '.repeat(depth));
    }
  }
  chunks.push(text.slice(start));
  return new TextEncoder().encode(chunks.join(''));
}

function compareMapKeys(left: (Token | Token[])[], right: (Token | Token[])[]): number {
  const a = left[0]; const b = right[0];
  const keyA = Array.isArray(a) ? a[0] : a;
  const keyB = Array.isArray(b) ? b[0] : b;
  if (typeof keyA?.value !== 'string' || typeof keyB?.value !== 'string') throw new JsonWireError();
  return compareUnicode(keyA.value, keyB.value);
}

/**
 * Decode a generic JSON value with integer tokens represented as BigInt.
 * Dynamic maps preserve Serde JSON Value's last-key-wins behavior. Specific
 * DTO decoders enforce their original required/unknown/duplicate-field rules.
 */
export function decodeJsonValue(bytes: Uint8Array): JsonValue {
  try {return projectJsonValue(decodeSerdeJson(bytes));}
  catch (error) {throw new JsonWireError(knownJsonDiagnostic(error));}
}

function projectJsonValue(value: unknown): JsonValue {
  if (value instanceof JsonNumber) return value.integer ? BigInt(value.value) : Number(value.value);
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return value;
  if (Array.isArray(value)) return value.map(projectJsonValue);
  if (typeof value !== 'object') throw new JsonWireError();
  const projected: Record<string, JsonValue> = {};
  for (const [key, item] of Object.entries(value)) {
    Object.defineProperty(projected, key, {value: projectJsonValue(item), enumerable: true,
      configurable: true, writable: true});
  }
  return projected;
}

export function readU32(value: unknown): number {
  const number = readJsonNumber(value);
  if (number === undefined || !number.integer) throw new Error('invalid u32');
  const integer = toU64(number.value);
  if (integer > 0xffff_ffffn) throw new Error('invalid u32');
  return Number(integer);
}

export function readU64(value: unknown): bigint {
  const number = readJsonNumber(value);
  if (number === undefined || !number.integer) throw new Error('invalid u64');
  return toU64(number.value);
}

export function readI64(value: unknown): bigint {
  const number = readJsonNumber(value);
  if (number === undefined || !number.integer) throw new Error('invalid i64');
  return toI64(number.value);
}

export function readF32(value: unknown): number {
  const number = readJsonNumber(value);
  if (number === undefined) throw new Error('invalid f32');
  const result = typeof number.value === 'bigint' ? integerToF32(number.value) : Math.fround(number.value);
  return result;
}

/** Avoid the u64→f64→f32 double-rounding boundary of Number(bigint). */
function integerToF32(value: bigint): number {
  const magnitude = value < 0n ? -value : value;
  const shift = magnitude.toString(2).length - 24;
  if (shift <= 0) return Number(value);
  let mantissa = magnitude >> BigInt(shift);
  const remainder = magnitude - (mantissa << BigInt(shift));
  const half = 1n << BigInt(shift - 1);
  if (remainder > half || (remainder === half && (mantissa & 1n) !== 0n)) mantissa += 1n;
  return (value < 0n ? -1 : 1) * Number(mantissa) * 2 ** shift;
}

export function encodeU64(value: IntegerInput): bigint {
  return toU64(value);
}

export function exactObject(value: unknown, fields: readonly string[]): Record<string, unknown> {
  const object = serdeObject(value, fields, fields);
  if (Object.keys(object).length !== fields.length) throw new Error('invalid object');
  return object;
}

/** Serde structs ignore unknown fields, but repeated declared fields fail. */
export function serdeObject(value: unknown, fields: readonly string[], required = fields): Record<string, unknown> {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) throw new Error('invalid object');
  const entries = objectEntries.get(value) ?? Object.entries(value);
  const seen = new Set<string>();
  for (const [index, [key]] of entries.entries()) {
    if (fields.includes(key) && seen.has(key)) throw new JsonWireError(jsonEntryKeyLocation(value, index));
    seen.add(key);
  }
  if (required.some((field) => !Object.hasOwn(value, field))) throw new Error('missing field');
  return value as Record<string, unknown>;
}

export function readString(value: unknown): string {
  if (typeof value !== 'string' || /[\ud800-\udfff]/u.test(value)) throw new Error('invalid string');
  return value;
}

export function readStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) throw new Error('invalid string array');
  return value.map(readString);
}

/** Exact JSON size for the finite DTO shape, stopping as soon as budget is met. */
export function jsonWireSize(value: unknown, budget: number): number {
  let size = 0;
  function add(count: number): void {size = Math.min(budget, size + count);}
  function stringSize(text: string): void {
    add(2);
    for (const character of text) {
      if (size >= budget) return;
      const point = character.codePointAt(0) ?? 0;
      if (point === 34 || point === 92 || [8, 9, 10, 12, 13].includes(point)) add(2);
      else if (point < 32) add(6);
      else add(point <= 0x7f ? 1 : point <= 0x7ff ? 2 : point <= 0xffff ? 3 : 4);
    }
  }
  function visit(item: unknown): void {
    if (size >= budget) return;
    if (item === null) {add(4); return;}
    if (typeof item === 'string') {stringSize(item); return;}
    if (typeof item === 'bigint' || typeof item === 'number' || typeof item === 'boolean') {
      add(String(item).length); return;
    }
    if (Array.isArray(item)) {
      add(2);
      for (let index = 0; index < item.length && size < budget; index += 1) {
        if (index > 0) add(1);
        visit(item[index]);
      }
      return;
    }
    if (typeof item !== 'object') throw new Error('invalid DTO value');
    add(2);
    let first = true;
    for (const [key, child] of Object.entries(item)) {
      if (size >= budget) return;
      if (!first) add(1);
      first = false;
      stringSize(key); add(1); visit(child);
    }
  }
  visit(value);
  return size;
}
