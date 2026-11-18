/** Original streaming_payload/tests.rs three missing complete cases; sink failure remains existing full test. */
import {expect, test} from 'vitest';
import {defineSerde} from '@research-assistant/workbench-backend-sdk/serde';
import {encodeCanonicalJsonValue, type JsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';
import {readJson, writeJson, PayloadError, type ReadPort, type WritePort} from '@research-assistant/workbench-backend-sdk/streaming-payload';
const codec = defineSerde<JsonValue>({kind: 'json'});
/** Test-only standard Vec<u8>/slice Read/Write adapters; no transport or alternate JSON codec. */
class Vec implements WritePort {private readonly chunks: Uint8Array[] = []; write(bytes: Uint8Array): number {this.chunks.push(Uint8Array.from(bytes)); return bytes.length;} flush(): void {} bytes(): Uint8Array {return Buffer.concat(this.chunks);}}
function slice(bytes: Uint8Array): ReadPort {let offset = 0; return {read(buffer) {const count = Math.min(buffer.length, bytes.length - offset); buffer.set(bytes.subarray(offset, offset + count)); offset += count; return count;}};}
function error(action: () => unknown): PayloadError {try {action();} catch (cause) {expect(cause).toBeInstanceOf(PayloadError); if (!(cause instanceof PayloadError)) throw cause; return cause;} throw new Error('original payload unexpectedly accepted');}
test('original_json_bytes_round_trip_without_a_frame_budget', () => {
  const original = {text: '稿'.repeat(10000), nullable: null}, [sink, digest] = writeJson(new Vec(), original, codec), bytes = sink.bytes(); expect(Buffer.from(bytes)).toEqual(Buffer.from(encodeCanonicalJsonValue(original))); expect(readJson(slice(bytes), digest.byteSize, digest.sha256, codec)).toEqual(original);
});
test('altered_digest_and_growth_are_rejected_after_the_original_parse', () => {
  const [sink, digest] = writeJson(new Vec(), {}, codec), bytes = sink.bytes(); expect(error(() => readJson(slice(bytes), digest.byteSize, '0'.repeat(64), codec)).failure).toEqual({kind: 'Integrity'});
  const grown = Uint8Array.from([...bytes, 32]); expect(error(() => readJson(slice(grown), digest.byteSize, digest.sha256, codec)).failure).toEqual({kind: 'Integrity'}); expect(error(() => readJson(slice(grown), 18446744073709551615n, digest.sha256, codec)).failure).toEqual({kind: 'Integrity'});
});
test('parse_errors_retain_safe_classification_and_position', () => {
  const bytes = Buffer.from('{\n  invalid'), result = error(() => readJson(slice(bytes), BigInt(bytes.length), '0'.repeat(64), codec)); expect(result.failure).toEqual({kind: 'Invalid', category: 'Syntax', line: 2, column: 3, ioKind: null});
});
