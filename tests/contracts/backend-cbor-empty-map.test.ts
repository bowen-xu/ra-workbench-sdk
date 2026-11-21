import {expect, test} from 'vitest';
import {defineSerde} from '@research-assistant/workbench-backend-sdk/serde';
import type {JsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';
import {PaperContextPreviewDecisionV1Serde} from '@research-assistant/workbench-backend-sdk/paper-context-preview';
import {decodePayload, encodePayload, PaperContextCodecError} from '@research-assistant/workbench-backend-sdk/paper-context-wire';

const valueCodec = defineSerde<JsonValue>({kind: 'json'});

test('decodes the original validated preview with its empty struct at EOF', () => {
  const frozen = 'oWl2YWxpZGF0ZWSg';
  expect(encodePayload({validated: {}}, PaperContextPreviewDecisionV1Serde)).toBe(frozen);
  expect(decodePayload(frozen, PaperContextPreviewDecisionV1Serde)).toEqual({validated: {}});
});

test('retains empty maps at the root and at the end of nested containers', () => {
  // Fixed CBOR bytes, independent of the SDK encoder.
  for (const [hex, value] of [
    ['a0', {}],
    ['81a0', [{}]],
    ['a16178a0', {x: {}}],
    ['a1617881a0', {x: [{}]}],
    ['82a0a0', [{}, {}]],
  ] as const) {
    expect(decodePayload(Buffer.from(hex, 'hex').toString('base64'), valueCodec)).toEqual(value);
    expect(decodePayload(encodePayload(value, valueCodec), valueCodec)).toEqual(value);
  }
});

test('empty map lookahead retains exact EOF and missing-content rejection', () => {
  for (const [hex, kind, offset] of [
    ['a000', 'Trailing', 1],
    ['81a000', 'Trailing', 2],
    ['a16178', 'Truncated', 3],
    ['a1', 'Truncated', 1],
  ] as const) {
    expect(() => decodePayload(Buffer.from(hex, 'hex').toString('base64'), valueCodec))
      .toThrowError(expect.objectContaining({name: 'PaperContextCodecError', kind, offset}));
  }
  expect(() => decodePayload('', valueCodec)).toThrowError(PaperContextCodecError);
});
