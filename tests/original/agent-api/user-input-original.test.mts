/** Two missing original user_input.rs cases. Legacy binding case remains in its complete existing test. */
import {expect, test} from 'vitest';
import {validateUserInput, type UserInput} from '@research-assistant/agent-api';
import {UserInputSerde} from '@research-assistant/workbench-backend-sdk/agent-shapes';
import {defineSerde} from '@research-assistant/workbench-backend-sdk/serde';
import {encodeJsonValue, decodeJsonValue, type JsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';
const codec = defineSerde<readonly UserInput[]>({kind: 'array', item: UserInputSerde.shape});
function object(value: JsonValue): Record<string, JsonValue> {if (value === null || typeof value !== 'object' || Array.isArray(value)) throw new Error('expected original wire object'); return value;}
test('files_have_stable_identity_without_content_revisions', () => {
  for (const legacy of [null, 'old-content-hash']) {
    const target: Record<string, JsonValue> = {kind: 'file', sourceId: 'source', resourceId: 'file'}; if (legacy !== null) target.revision = legacy;
    const input = codec.decode(encodeJsonValue([{type: 'text', text: '@file', textElements: [{startUtf16: 0n, endUtf16: 5n, itemIndex: 1n}]}, {type: 'mention', name: 'file', target}]));
    expect(() => validateUserInput(input, '@file')).not.toThrow();
    const wire = decodeJsonValue(codec.encode(input)); if (!Array.isArray(wire)) throw new Error('expected original input array'); const targetWire = object(object(wire[1]).target); expect(Object.hasOwn(targetWire, 'revision')).toBe(false);
  }
});
test('structured_skill_identity_survives_roundtrip', () => {
  const input: readonly UserInput[] = [{type: 'text', text: '@review', textElements: [{startUtf16: 0n, endUtf16: 7n, itemIndex: 1n}]}, {type: 'skill', name: 'review', identity: {environment_id: 'application', source_id: '.agents/skills/review/SKILL.md', revision: 'version'}}];
  expect(() => validateUserInput(input, '@review')).not.toThrow(); expect(codec.decode(codec.encode(input))).toEqual(input); expect(() => validateUserInput(input, 'edited')).toThrow();
});
