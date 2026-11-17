/** All original prompt_template.rs tests, source 864a8e5. */
import {expect,test} from 'vitest';
import {Template,TemplateError,TemplateParseError,TemplateRenderError,render} from '@research-assistant/agent-api/prompt-template';
test('render_replaces_placeholders_with_and_without_whitespace',()=>expect(render('Hello, {{ name }}. You are in {{place}}. {{ name }} is repeated.',[['name','Codex'],['place','codex-rs']])).toBe('Hello, Codex. You are in codex-rs. Codex is repeated.'));
test('parsed_templates_can_be_reused',()=>{const t=Template.parse('{{greeting}}, {{ name }}!');expect(t.render([['greeting','Hello'],['name','Codex']])).toBe('Hello, Codex!');expect(t.render([['greeting','Hi'],['name','builder']])).toBe('Hi, builder!');});
test('placeholders_are_sorted_and_unique',()=>expect(Template.parse('{{ b }} {{ a }} {{ b }}').placeholders()).toEqual(['a','b']));
test('render_supports_multiline_templates_and_adjacent_placeholders',()=>expect(render('Line 1: {{first}}{{second}}\nLine 2: {{ third }}',[['first','A'],['second','B'],['third','C']])).toBe('Line 1: AB\nLine 2: C'));
test('render_supports_literal_delimiter_escapes',()=>expect(render('literal open: {{{{, literal close: }}}}, value: {{ name }}',[['name','Codex']])).toBe('literal open: {{, literal close: }}, value: Codex'));
function parseFailure(source:string,code:TemplateParseError['code']):void{try{Template.parse(source);throw new Error('expected parse error');}catch(error){expect(error).toBeInstanceOf(TemplateParseError);expect(error).toMatchObject({code,start:7});}}
test('parse_errors_when_placeholder_is_empty',()=>parseFailure('Hello, {{   }}.','EmptyPlaceholder'));
test('parse_errors_when_placeholder_is_unterminated',()=>parseFailure('Hello, {{ name.','UnterminatedPlaceholder'));
test('parse_errors_when_placeholder_is_nested',()=>parseFailure('Hello, {{ outer {{ inner }} }}.','NestedPlaceholder'));
test('parse_errors_when_closing_delimiter_is_unmatched',()=>parseFailure('Hello, }} world.','UnmatchedClosingDelimiter'));
function renderFailure(values:readonly(readonly[string,string])[],code:TemplateRenderError['code'],variable:string):void{try{Template.parse('Hello, {{ name }}.').render(values);throw new Error('expected render error');}catch(error){expect(error).toBeInstanceOf(TemplateRenderError);expect(error).toMatchObject({code,variable});}}
test('render_errors_when_placeholder_is_missing',()=>renderFailure([],'MissingValue','name'));
test('render_errors_when_extra_value_is_provided',()=>renderFailure([['name','Codex'],['unused','extra']],'ExtraValue','unused'));
test('render_errors_when_duplicate_value_is_provided',()=>renderFailure([['name','Codex'],['name','other']],'DuplicateValue','name'));
test('variable_contents_are_literal_and_not_reparsed',()=>expect(Template.parse('{{ value }}').render([['value','{{ unknown }}\n</source> $&']])).toBe('{{ unknown }}\n</source> $&'));
test('non_ascii_error_locations_are_utf8_bytes',()=>parseFailure('中😀{{ }}','EmptyPlaceholder'));
test('render_function_wraps_parse_errors',()=>{try{render('Hello, }} world.',[['name','Codex']]);throw new Error('expected wrapper');}catch(error){expect(error).toBeInstanceOf(TemplateError);expect(error).toMatchObject({code:'Parse',cause:expect.objectContaining({code:'UnmatchedClosingDelimiter',start:7})});}});
test('render_function_wraps_render_errors',()=>{try{render('Hello, {{ name }}.',[['extra','Codex']]);throw new Error('expected wrapper');}catch(error){expect(error).toBeInstanceOf(TemplateError);expect(error).toMatchObject({code:'Render',cause:expect.objectContaining({code:'MissingValue',variable:'name'})});}});
