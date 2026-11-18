/** Original agent-api/text_patch/address.rs test; same complete frontend fixture. */
import {readFileSync} from 'node:fs';
import {expect, test} from 'vitest';
import {parse, format} from '@research-assistant/agent-api/text-patch/address';
import {decodeJsonValue, type JsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';
function object(value: JsonValue): Record<string, JsonValue> {if (value === null || typeof value !== 'object' || Array.isArray(value)) throw new Error('expected original fixture object'); return value;}
test('matches_the_frontend_namespace_and_encoding_contract', () => {
  const fixture = object(decodeJsonValue(readFileSync(new URL('../../fixtures/source-addresses.json', import.meta.url))));
  if (!Array.isArray(fixture.valid) || !Array.isArray(fixture.invalid)) throw new Error('expected original fixture arrays');
  for (const value of fixture.valid) {const entry = object(value); if (typeof entry.uri !== 'string') throw new Error('fixture URI must be a string'); const path = parse(entry.uri); expect(path).toEqual(entry.path); expect(parse(format(path))).toEqual(path);}
  for (const uri of fixture.invalid) {if (typeof uri !== 'string') throw new Error('fixture URI must be a string'); expect(() => parse(uri), uri).toThrow();}
  expect(() => parse('source://notes/id:#block{b}')).toThrow();
});
