/** Regression coverage for source-transfer errors found by the strict repair pass. */
import {expect, test} from 'vitest';
import {knowledge_promotion, paper_context_wire, writing_project} from '@research-assistant/workbench-backend-sdk';
import {defineSerde} from '@research-assistant/workbench-backend-sdk/serde';
import {decodeJsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';

const text = new TextEncoder();

test('shared byte decoder rejects invalid UTF-8 without rejecting a literal replacement character', () => {
  const codec = defineSerde<{value: string}>({kind: 'struct', denyUnknown: false, fields: {
    value: {shape: {kind: 'string'}},
  }});
  for (const invalid of [[0xff], [0x80], [0xc0, 0xaf], [0xed, 0xa0, 0x80],
    [0xf4, 0x90, 0x80, 0x80], [0xe2, 0x82]]) {
    const bytes = Uint8Array.from([...text.encode('{"value":"'), ...invalid, ...text.encode('"}')]);
    expect(() => codec.decode(bytes)).toThrow();
    expect(() => decodeJsonValue(bytes)).toThrow();
  }
  const valid = {value: '� 中文 😀'};
  expect(codec.decode(codec.encode(valid))).toEqual(valid);
  expect(decodeJsonValue(text.encode(JSON.stringify(valid)))).toEqual(valid);
});

test('u16 rejects out-of-range and non-integer wire values', () => {
  const codec = defineSerde<number>({kind: 'u16'});
  for (const value of [0, 65535]) expect(codec.decode(codec.encode(value))).toBe(value);
  for (const value of [-1, 65536, 1.5, NaN, Infinity]) expect(() => codec.encode(value)).toThrow();
  for (const value of ['-1', '65536', '1.5', '"1"']) expect(() => codec.decode(text.encode(value))).toThrow();
});

test('project envelopes retain the original distinct nested wire owners', () => {
  const inputs: readonly writing_project.Input[] = [
    {kind: 'transfer', input: {kind: 'inspectImport', sourcePath: '/synthetic/project.zip'}},
    {kind: 'compile', input: {phase: 'validateEngine', engine: 'pdflatex'}},
    {kind: 'bibliographyMutation', input: {phase: 'prepareSearch', scope: 'project', libraryAvailable: false}},
    {kind: 'bibliographyRekey', input: {phase: 'source', source: 'text', mapping: {old: 'new'}}},
  ];
  const decisions: readonly writing_project.Decision[] = [
    {kind: 'noteAsset', decision: {kind: 'validated'}},
    {kind: 'transfer', decision: {kind: 'files', files: ['main.tex']}},
    {kind: 'compile', decision: {kind: 'accepted'}},
    {kind: 'bibliographyMutation', decision: {kind: 'accepted'}},
    {kind: 'bibliographyRekey', decision: {kind: 'source', text: 'text'}},
  ];
  for (const value of inputs) {
    expect(writing_project.InputSerde.decode(writing_project.InputSerde.encode(value))).toEqual(value);
    expect(paper_context_wire.decodePayload(paper_context_wire.encodePayload(value, writing_project.InputSerde), writing_project.InputSerde)).toEqual(value);
  }
  for (const value of decisions) {
    expect(writing_project.DecisionSerde.decode(writing_project.DecisionSerde.encode(value))).toEqual(value);
    expect(paper_context_wire.decodePayload(paper_context_wire.encodePayload(value, writing_project.DecisionSerde), writing_project.DecisionSerde)).toEqual(value);
  }
});

test('foundation unit rejection retains the original deny_unknown_fields boundary', () => {
  const codec = knowledge_promotion.foundations.FoundationRejectionV1Serde;
  expect(codec.decode(text.encode('{"kind":"notFound"}'))).toEqual({kind: 'notFound'});
  expect(() => codec.decode(text.encode('{"kind":"notFound","extra":true}'))).toThrow();
  expect(() => codec.decode(text.encode('"notFound"'))).toThrow();
});
