import {expect, test} from 'vitest';
import {defineSerde} from '@research-assistant/workbench-backend-sdk/serde';

// Original Agent event.rs skips false native provenance and regular task kind.
// Defaults on their own never authorize omission of another field.
const codec = defineSerde({kind: 'struct', denyUnknown: true, fields: {
  native: {shape: {kind: 'bool'}, default: false, skipIf: value => value === false},
  task: {shape: {kind: 'string'}, default: 'regular', skipIf: value => value === 'regular'},
  retained: {shape: {kind: 'bool'}, default: false},
}});
const text = (bytes: Uint8Array) => new TextDecoder().decode(bytes);

test('field-specific predicates preserve legacy omission and explicit nondefault facts', () => {
  expect(text(codec.encode({native: false, task: 'regular', retained: false}))).toBe('{"retained":false}');
  expect(text(codec.encode({native: true, task: 'compact', retained: false}))).toBe('{"native":true,"task":"compact","retained":false}');
  expect(codec.decode(new TextEncoder().encode('{"retained":false}'))).toEqual({native: false, task: 'regular', retained: false});
  expect(text(codec.encode(codec.decode(new TextEncoder().encode('{"native":false,"task":"regular","retained":false}'))))).toBe('{"retained":false}');
});

test('nonmatching predicates preserve type validation and other omission policies', () => {
  expect(() => codec.encode({native: 'false', task: 'regular', retained: false})).toThrow();
  const option = defineSerde({kind: 'struct', denyUnknown: true, fields: {
    absent: {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true},
    empty: {shape: {kind: 'array', item: {kind: 'string'}}, skipEmpty: true},
    explicit: {shape: {kind: 'option', item: {kind: 'string'}}},
  }});
  expect(text(option.encode({absent: null, empty: [], explicit: null}))).toBe('{"explicit":null}');
});
