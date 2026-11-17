import {readFileSync} from 'node:fs';
import {expect, test} from 'vitest';
import {Template, TemplateError, TemplateParseError, TemplateRenderError, render} from '@research-assistant/agent-api/prompt-template';
import {validateSkillIdentity, SkillError} from '@research-assistant/agent-api/skills';
import {retrievalContext, SubmissionError} from '@research-assistant/agent-api/submission';

interface Entry {source: string; error: string | null; placeholders?: string[]; message?: string}
const golden = JSON.parse(readFileSync(new URL('./backend-fixtures/path-golden.json', import.meta.url), 'utf8')) as {templates: Entry[]};

test.each(golden.templates)('original Rust template parse: $source', (entry) => {
  if (entry.error === null) expect(Template.parse(entry.source).placeholders()).toEqual(entry.placeholders);
  else {
    try {Template.parse(entry.source); throw new Error('expected parse error');}
    catch (error) {
      expect(error).toBeInstanceOf(TemplateParseError);
      expect((error as TemplateParseError).message).toBe(entry.message);
      expect(`${(error as TemplateParseError).code} { start: ${(error as TemplateParseError).start} }`).toBe(entry.error);
    }
  }
});

test('original template repeated placeholder, sorted names and literal escapes', () => {
  expect(render('Hello {{ name }} / {{name}}', [['name', 'Ada']])).toBe('Hello Ada / Ada');
  expect(render('literal open: {{{{, literal close: }}}}, value: {{ name }}', [['name', 'Codex']]))
    .toBe('literal open: {{, literal close: }}, value: Codex');
  expect(render('Line {{a}}\n{{b}}', [['b', 'B'], ['a', 'A']])).toBe('Line A\nB');
  expect(Template.parse('{{🧪}}{{\ue000}}').placeholders()).toEqual(['\ue000', '🧪']);
});

test('original template missing, duplicate and extra variable precedence', () => {
  expect(() => Template.parse('{{name}}').render([])).toThrow(TemplateRenderError);
  expect(() => Template.parse('{{name}}').render([['name', 'a'], ['name', 'a']])).toThrow('provided more than once');
  expect(() => Template.parse('{{name}}').render([['unused', 'x']])).toThrow('missing a value');
  expect(() => Template.parse('constant').render([['b', 'x'], ['a', 'x']])).toThrow('`a` is not used');
  expect(() => render('}}', [])).toThrow(TemplateError);
});

test('original skill provenance validation counts UTF-8 and Rust whitespace', () => {
  const identity = {environment_id: 'application', source_id: '.agents/skills/review/SKILL.md', revision: 'version'};
  expect(validateSkillIdentity(identity)).toBeUndefined();
  for (const revision of ['', '\u0085', '\u0000', 'é'.repeat(513)]) {
    expect(() => validateSkillIdentity({...identity, revision})).toThrow(SkillError);
  }
  expect(validateSkillIdentity({...identity, revision: 'é'.repeat(512)})).toBeUndefined();
});

test('original retrieval constructor freezes context without granting permissions', () => {
  expect(retrievalContext('trace', 'resource', 'revision', 'query', 'text', null)).toEqual({
    sourceId: 'retrieval:trace', kind: 'retrieval', resourceId: 'resource', revision: 'revision', anchor: null, text: 'text',
  });
  for (const trace of ['', '\n', 'é'.repeat(81)]) {
    expect(() => retrievalContext(trace, 'resource', 'revision', 'query', 'text', null)).toThrow(SubmissionError);
  }
  expect(() => retrievalContext('trace', 'resource', 'revision', 'q'.repeat(16_385), 'text', null)).toThrow(SubmissionError);
});
