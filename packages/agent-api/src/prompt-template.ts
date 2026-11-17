/**
 * Port of SDK 864a8e5 prompt_template.rs, originally migrated from OpenAI Codex
 * codex-rs/utils/template/src/lib.rs at e363b08c9175ac1cbe5893615dd2cb9ddf95043b.
 * Copyright 2025 OpenAI, Apache-2.0; see ../third-party/codex/{LICENSE,NOTICE}.
 */
export type TemplateParseErrorCode = 'EmptyPlaceholder' | 'NestedPlaceholder'
  | 'UnmatchedClosingDelimiter' | 'UnterminatedPlaceholder';
export class TemplateParseError extends Error {
  constructor(readonly code: TemplateParseErrorCode, readonly start: number) {
    const messages = {
      EmptyPlaceholder: `template placeholder at byte ${start} is empty`,
      NestedPlaceholder: 'template placeholder starting at byte ' + start + ' contains a nested `{`',
      UnmatchedClosingDelimiter: 'template contains an unmatched `}` at byte ' + start,
      UnterminatedPlaceholder: 'template placeholder starting at byte ' + start + ' is missing `}`',
    };
    super(messages[code]);
    this.name = 'TemplateParseError';
  }
}
export type TemplateRenderErrorCode = 'DuplicateValue' | 'ExtraValue' | 'MissingValue';
export class TemplateRenderError extends Error {
  readonly variable: string;
  constructor(readonly code: TemplateRenderErrorCode, variable: string) {
    const messages = {
      DuplicateValue: 'template value `' + variable + '` was provided more than once',
      ExtraValue: 'template value `' + variable + '` is not used by this template',
      MissingValue: 'template placeholder `' + variable + '` is missing a value',
    };
    super(messages[code]);
    this.name = 'TemplateRenderError';
    this.variable = variable;
  }
}

export class TemplateError extends Error {
  readonly code: 'Parse' | 'Render';
  override readonly cause: TemplateParseError | TemplateRenderError;
  constructor(cause: TemplateParseError | TemplateRenderError) {
    super(cause.message, {cause});
    this.name = 'TemplateError';
    this.code = cause instanceof TemplateParseError ? 'Parse' : 'Render';
    this.cause = cause;
  }
}

type Segment = {readonly kind: 'literal'; readonly value: string}
  | {readonly kind: 'placeholder'; readonly value: string};

export class Template {
  private constructor(private readonly names: readonly string[], private readonly segments: readonly Segment[]) {}

  static parse(source: string): Template {
    if (/[\ud800-\udfff]/u.test(source)) throw new TypeError('template must be a Unicode string');
    const names = new Set<string>();
    const segments: Segment[] = [];
    let cursor = 0;
    let literalStart = 0;
    const fail = (code: TemplateParseErrorCode, position: number): never => {
      throw new TemplateParseError(code, new TextEncoder().encode(source.slice(0, position)).length);
    };
    function pushLiteral(value: string): void {
      if (value === '') return;
      const last = segments.at(-1);
      if (last?.kind === 'literal') segments[segments.length - 1] = {kind: 'literal', value: last.value + value};
      else segments.push({kind: 'literal', value});
    }
    while (cursor < source.length) {
      if (source.startsWith('{{{{', cursor) || source.startsWith('}}}}', cursor)) {
        pushLiteral(source.slice(literalStart, cursor));
        pushLiteral(source.slice(cursor, cursor + 2));
        cursor += 4;
        literalStart = cursor;
        continue;
      }
      if (source.startsWith('{{', cursor)) {
        pushLiteral(source.slice(literalStart, cursor));
        const start = cursor;
        cursor += 2;
        const placeholderStart = cursor;
        while (cursor < source.length && !source.startsWith('}}', cursor)) {
          if (source.startsWith('{{', cursor)) fail('NestedPlaceholder', start);
          cursor += 1;
        }
        if (cursor >= source.length) fail('UnterminatedPlaceholder', start);
        const name = source.slice(placeholderStart, cursor).replace(/^\p{White_Space}+|\p{White_Space}+$/gu, '');
        if (name === '') fail('EmptyPlaceholder', start);
        names.add(name);
        segments.push({kind: 'placeholder', value: name});
        cursor += 2;
        literalStart = cursor;
        continue;
      }
      if (source.startsWith('}}', cursor)) fail('UnmatchedClosingDelimiter', cursor);
      cursor += 1;
    }
    pushLiteral(source.slice(literalStart));
    return new Template([...names].sort(compareUnicode), segments);
  }

  placeholders(): readonly string[] {return this.names;}

  render(variables: Iterable<readonly [string, string]>): string {
    const values = new Map<string, string>();
    for (const [name, value] of variables) {
      if (values.has(name)) throw new TemplateRenderError('DuplicateValue', name);
      values.set(name, value);
    }
    for (const name of this.names) {
      if (!values.has(name)) throw new TemplateRenderError('MissingValue', name);
    }
    for (const name of [...values.keys()].sort(compareUnicode)) {
      if (!this.names.includes(name)) throw new TemplateRenderError('ExtraValue', name);
    }
    return this.segments.map((segment) => {
      if (segment.kind === 'literal') return segment.value;
      const value = values.get(segment.value);
      if (value === undefined) throw new TemplateRenderError('MissingValue', segment.value);
      return value;
    }).join('');
  }
}

/** Preserve Rust BTreeMap/BTreeSet UTF-8 order, including astral identifiers. */
function compareUnicode(left: string, right: string): number {
  const a = [...left]; const b = [...right];
  for (let index = 0; index < Math.min(a.length, b.length); index += 1) {
    const x = a[index]?.codePointAt(0) ?? 0; const y = b[index]?.codePointAt(0) ?? 0;
    if (x !== y) return x - y;
  }
  return a.length - b.length;
}

export function render(template: string, variables: Iterable<readonly [string, string]>): string {
  try {return Template.parse(template).render(variables);}
  catch (error) {
    if (error instanceof TemplateParseError || error instanceof TemplateRenderError) throw new TemplateError(error);
    throw error;
  }
}
