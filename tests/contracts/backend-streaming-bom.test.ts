import {createHash} from 'node:crypto';
import {expect, test} from 'vitest';
import {defineSerde} from '@research-assistant/workbench-backend-sdk/serde';
import type {JsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';
import {CatalogOutputSerde, type CatalogOutput} from '@research-assistant/workbench-backend-sdk/catalog';
import {readJson, PayloadError, type ReadPort} from '@research-assistant/workbench-backend-sdk/streaming-payload';

const codec = defineSerde<JsonValue>({kind: 'json'});
const digest = (bytes: Uint8Array): string => createHash('sha256').update(bytes).digest('hex');

function shortReads(bytes: Uint8Array, maximum: number): ReadPort {
  let offset = 0;
  return {read(buffer) {
    const count = Math.min(buffer.length, maximum, bytes.length - offset);
    buffer.set(bytes.subarray(offset, offset + count));
    offset += count;
    return count;
  }};
}

function payloadError(action: () => unknown): PayloadError {
  try {action();} catch (cause) {
    expect(cause).toBeInstanceOf(PayloadError);
    if (cause instanceof PayloadError) return cause;
    throw cause;
  }
  throw new Error('invalid JSON unexpectedly accepted');
}

for (const maximum of [1, 2, 3, 7, 8192]) {
  test(`streaming JSON preserves literal and escaped in-string BOM with ${maximum}-byte source reads`, () => {
    const bytes = Buffer.from('{"\uFEFFkey":"\uFEFFstart","middle":"left\uFEFFright","end":"end\uFEFF","escaped":"A\\uFEFFB","emoji":"🙂\uFEFF"}');
    const expected = {'\uFEFFkey': '\uFEFFstart', middle: 'left\uFEFFright', end: 'end\uFEFF', escaped: 'A\uFEFFB', emoji: '🙂\uFEFF'};
    expect(codec.decode(bytes)).toEqual(expected);
    expect(readJson(shortReads(bytes, maximum), bytes.length, digest(bytes), codec)).toEqual(expected);

    // Put EF at the final byte of the parser's own 8 KiB read window.
    const head = '{"value":"A', padding = 8191 - Buffer.byteLength(head);
    const boundary = Buffer.from(' '.repeat(padding) + head + '\uFEFFB"}');
    expect(boundary[8191]).toBe(0xef);
    expect(readJson(shortReads(boundary, maximum), boundary.length, digest(boundary), codec)).toEqual({value: 'A\uFEFFB'});
  });
}

test('the current Native catalog result codec preserves a BOM inside bodyJson with a valid payload digest', () => {
  const original: CatalogOutput = {kind: 'contextMetadata', outcome: {input: {cborBase64: 'AA=='},
    decision: {status: 'projected', bodyJson: '{"title":"left\uFEFFright"}'}}};
  const bytes = CatalogOutputSerde.encode(original);
  expect(Buffer.from(bytes).includes(Buffer.from('\uFEFF'))).toBe(true);
  expect(CatalogOutputSerde.decode(bytes)).toEqual(original);
  expect(readJson(shortReads(bytes, 2), bytes.length, digest(bytes), CatalogOutputSerde)).toEqual(original);
});

test('a document-leading BOM remains a syntax error instead of being silently stripped', () => {
  const bytes = Buffer.from('\uFEFF{"value":"valid"}');
  expect(() => codec.decode(bytes)).toThrow();
  for (const maximum of [1, 2, 3]) {
    expect(payloadError(() => readJson(shortReads(bytes, maximum), bytes.length, digest(bytes), codec)).failure)
      .toEqual({kind: 'Invalid', category: 'Syntax', line: 1, column: 1, ioKind: null});
  }
});

test('invalid UTF-8 inside strings remains a syntax failure across source boundaries', () => {
  for (const invalid of [[0xc0, 0xaf], [0xed, 0xa0, 0x80], [0xe2, 0x28, 0xa1], [0x80]]) {
    const bytes = Buffer.concat([Buffer.from('{"value":"'), Buffer.from(invalid), Buffer.from('"}')]);
    expect(() => codec.decode(bytes)).toThrow();
    for (const maximum of [1, 2, 3]) {
      expect(payloadError(() => readJson(shortReads(bytes, maximum), bytes.length, digest(bytes), codec)).failure)
        .toMatchObject({kind: 'Invalid', category: 'Syntax', ioKind: null});
    }
  }
});
