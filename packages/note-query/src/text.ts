import {CaseMapper, Locale} from 'icu';

/** Rebuild normalized catalog/search projections when this identity changes. */
export const noteNormalizationVersion = 'icu4x-2.4.0/root-lower-js-space/v1';

const encoder = new TextEncoder();

export interface NoteTextProjection {
  readonly normalizationVersion: string;
  fold(text: string): string;
  queryTerms(text: string): string[];
  displayTitle(body: string, quote: string, fallback: string): string;
}

/** Own one pinned Unicode mapper per query/index owner after Wasm initialization. */
export function createNoteTextProjection(): NoteTextProjection {
  const mapper = new CaseMapper();
  const rootLocale = Locale.fromString('und');
  const fold = (text: string): string => mapper.lowercase(text, rootLocale);

  return {
    normalizationVersion: noteNormalizationVersion,
    fold,
    queryTerms(text: string): string[] {
      if (encoder.encode(text).length > 4096) {
        throw new Error('note_catalog_search_invalid：搜索文本超过安全长度。');
      }
      const terms = new Set<string>();
      for (const part of fold(text).split(/\s+/u)) {
        if (part.length === 0) continue;
        if (encoder.encode(part).length > 512) {
          throw new Error('note_catalog_search_invalid：搜索词过长。');
        }
        if (terms.has(part)) continue;
        if (terms.size === 32) {
          throw new Error('note_catalog_search_invalid：搜索词数量过多。');
        }
        terms.add(part);
      }
      return [...terms];
    },
    displayTitle,
  };
}

function firstNonemptyLine(text: string): string {
  return text.split('\n').map(line => line.trim()).find(line => line.length > 0) ?? '';
}

function displayTitle(body: string, quote: string, fallback: string): string {
  const text = firstNonemptyLine(body) || firstNonemptyLine(quote) || fallback;
  let title = '';
  for (const scalar of text) {
    if (title.length + scalar.length > 100) break;
    title += scalar;
  }
  return title;
}
