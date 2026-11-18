import {describe, expect, test} from 'vitest';
import {defineSerde, normalizeUuid, SerdeError} from '@research-assistant/workbench-backend-sdk/serde';

// Original uuid 1.24.0 parser.rs: try_parse accepts lengths 32/36/38/45,
// with literal lowercase URN prefix and no RFC version/variant validation.
const canonical = 'a987fbc9-4bed-0789-0abc-4fbed1a1f1f1';
const codec = defineSerde<string>({kind: 'uuid'});
const bytes = (value: string): Uint8Array => new TextEncoder().encode(JSON.stringify(value));

describe('original Rust UUID text contract', () => {
  test('accepts all four original shapes and hexadecimal case through the single codec', () => {
    for (const hex of [canonical, canonical.toUpperCase()]) {
      for (const value of [hex, hex.replaceAll('-', ''), '{' + hex + '}', 'urn:uuid:' + hex]) {
        expect(normalizeUuid(value)).toBe(canonical);
        expect(codec.decode(bytes(value))).toBe(canonical);
        expect(codec.encode(value)).toEqual(bytes(canonical));
      }
    }
  });

  test('rejects case changes to the literal URN prefix and wrapped simple forms', () => {
    for (const value of ['URN:UUID:' + canonical, 'urn:UUID:' + canonical,
      'Urn:uuid:' + canonical, '{' + canonical.replaceAll('-', '') + '}',
      'urn:uuid:' + canonical.replaceAll('-', ''), '{{' + canonical + '}}',
      canonical + '\n', ' ' + canonical, canonical + '\0',
      canonical.replace('a', 'ａ'), canonical.replace('a', 'g')]) {
      expect(() => normalizeUuid(value)).toThrow(SerdeError);
      expect(() => codec.decode(bytes(value))).toThrow(SerdeError);
      expect(() => codec.encode(value)).toThrow(SerdeError);
    }
  });

  test('preserves arbitrary original version and variant nibbles including nil and max', () => {
    for (const version of '0123456789abcdef') {
      for (const variant of '0123456789abcdef') {
        const value = 'a987fbc9-4bed-' + version + '789-' + variant + 'abc-4fbed1a1f1f1';
        expect(codec.decode(bytes(value))).toBe(value);
      }
    }
    for (const value of ['00000000-0000-0000-0000-000000000000', 'ffffffff-ffff-ffff-ffff-ffffffffffff']) {
      expect(codec.decode(bytes(value))).toBe(value);
    }
  });
});
