/** Original streaming_payload/tests.rs three missing complete cases; sink failure remains existing full test. */
import {createHash} from 'node:crypto';
import {expect, test} from 'vitest';
import {defineSerde} from '@research-assistant/workbench-backend-sdk/serde';
import {encodeCanonicalJsonValue, type JsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';
import {readJson, writeJson, PayloadError, type ReadPort, type WritePort} from '@research-assistant/workbench-backend-sdk/streaming-payload';
const codec = defineSerde<JsonValue>({kind: 'json'});
/** Test-only standard Vec<u8>/slice Read/Write adapters; no transport or alternate JSON codec. */
class Vec implements WritePort {private readonly chunks: Uint8Array[] = []; write(bytes: Uint8Array): number {this.chunks.push(Uint8Array.from(bytes)); return bytes.length;} flush(): void {} bytes(): Uint8Array {return Buffer.concat(this.chunks);}}
function slice(bytes: Uint8Array): ReadPort {let offset = 0; return {read(buffer) {const count = Math.min(buffer.length, bytes.length - offset); buffer.set(bytes.subarray(offset, offset + count)); offset += count; return count;}};}
function shortSlice(bytes: Uint8Array, maximum: number, observed: {reads: number[]; consumed: number}): ReadPort {
  let offset = 0;
  return {read(buffer) {
    observed.reads.push(buffer.length);
    const count = Math.min(maximum, buffer.length, bytes.length - offset);
    buffer.set(bytes.subarray(offset, offset + count));
    offset += count;
    observed.consumed += count;
    return count;
  }};
}
function error(action: () => unknown): PayloadError {try {action();} catch (cause) {expect(cause).toBeInstanceOf(PayloadError); if (!(cause instanceof PayloadError)) throw cause; return cause;} throw new Error('original payload unexpectedly accepted');}
test('original_json_bytes_round_trip_without_a_frame_budget', () => {
  const original = {text: '稿'.repeat(10000), nullable: null}, [sink, digest] = writeJson(new Vec(), original, codec), bytes = sink.bytes(); expect(Buffer.from(bytes)).toEqual(Buffer.from(encodeCanonicalJsonValue(original))); expect(readJson(slice(bytes), digest.byteSize, digest.sha256, codec)).toEqual(original);
});
test('altered_digest_and_growth_are_rejected_after_the_original_parse', () => {
  const [sink, digest] = writeJson(new Vec(), {}, codec), bytes = sink.bytes(); expect(error(() => readJson(slice(bytes), digest.byteSize, '0'.repeat(64), codec)).failure).toEqual({kind: 'Integrity'});
  const grown = Uint8Array.from([...bytes, 32]); expect(error(() => readJson(slice(grown), digest.byteSize, digest.sha256, codec)).failure).toEqual({kind: 'Integrity'}); expect(error(() => readJson(slice(grown), 18446744073709551615n, digest.sha256, codec)).failure).toEqual({kind: 'Integrity'});
});
test('short_reads_are_reassembled_and_never_exceed_the_declared_growth_limit', () => {
  const original = {text: 'short-read'.repeat(2048)}, [sink, digest] = writeJson(new Vec(), original, codec);
  const observed = {reads: [] as number[], consumed: 0};
  expect(readJson(shortSlice(sink.bytes(), 3, observed), digest.byteSize, digest.sha256, codec)).toEqual(original);
  expect(BigInt(observed.consumed)).toBe(digest.byteSize);
  expect(Math.max(...observed.reads)).toBeLessThanOrEqual(Number(digest.byteSize) + 1);
});
test('parse_errors_retain_safe_classification_and_position', () => {
  const bytes = Buffer.from('{\n  invalid'), result = error(() => readJson(slice(bytes), BigInt(bytes.length), '0'.repeat(64), codec)); expect(result.failure).toEqual({kind: 'Invalid', category: 'Syntax', line: 2, column: 3, ioKind: null});
});
test('end_of_stream_errors_retain_the_original_eof_category', () => {
  const result = error(() => readJson(slice(new Uint8Array()), 0n, '0'.repeat(64), codec));
  expect(result.failure).toEqual({kind: 'Invalid', category: 'Eof', line: 1, column: 0, ioKind: null});
});
test('incremental_decoder_keeps_the_read_window_bounded_across_utf8_and_escape_boundaries', () => {
  const original = {text: '边界🙂\\n'.repeat(4096), number: 1.25e-12, nested: {items: [null, true, 42n]}};
  const [sink, digest] = writeJson(new Vec(), original, codec);
  const observed = {reads: [] as number[], consumed: 0};
  expect(readJson(shortSlice(sink.bytes(), 7, observed), digest.byteSize, digest.sha256, codec)).toEqual(original);
  expect(Math.max(...observed.reads)).toBeLessThanOrEqual(8192);
  expect(BigInt(observed.consumed)).toBe(digest.byteSize);
});
test('incremental_decoder_maps_source_failures_to_the_original_io_category', () => {
  const source: ReadPort = {read() {throw {kind: 'BrokenPipe'};}};
  const result = error(() => readJson(source, 3n, '0'.repeat(64), codec));
  expect(result.failure).toEqual({kind: 'Invalid', category: 'Io', line: 0, column: 0, ioKind: 'BrokenPipe'});
});
test('incremental_decoder_accepts_valid_json_surrogate_pairs_and_rejects_lone_surrogates', () => {
  const encoded = new TextEncoder().encode('"\\uD83D\\uDE00"');
  const digest = createHash('sha256').update(encoded).digest('hex');
  expect(readJson(slice(encoded), BigInt(encoded.length), digest, codec)).toBe('😀');
  const lone = new TextEncoder().encode('"\\uD83D"');
  expect(error(() => readJson(slice(lone), BigInt(lone.length), createHash('sha256').update(lone).digest('hex'), codec)).failure.category).toBe('Syntax');
});
