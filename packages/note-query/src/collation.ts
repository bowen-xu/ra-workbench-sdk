/** Candidate identity. Every engine, data, option or encoding change rebuilds keys. */
export const noteCollationVersion =
  'duckdb-wasm-1.32.0/icu-66.1/zh-CN/kn-primary/hex-bytes/v1';

export const noteCollationExtensionSha256 =
  'c152a87bf98d792ad64ef0b7bf2df89ab06ace37f49edd00b378da6163e8b38c';

export interface NoteCollation {
  readonly collationVersion: string;
  sortKey(text: string): Uint8Array;
  close(): void;
}

interface CollationResult {
  getChild(name: string): {get(index: number): unknown} | null;
}

/** The public blocking query subset supplied by the external engine owner. */
export interface NoteCollationConnection {
  query(sql: string): CollationResult;
  prepare(sql: string): {query(text: string): CollationResult; close(): void};
}

/**
 * Use an initialized, pinned DuckDB-Wasm ICU connection owned by the caller.
 * The caller validates extension bytes before loading and closes this statement
 * before its connection. This factory performs no network or filesystem I/O.
 */
export function createNoteCollation(connection: NoteCollationConnection): NoteCollation {
  const version: unknown = connection.query('select version() as version').getChild('version')?.get(0);
  if (version !== 'v1.4.3') {
    throw new Error('note_catalog_collation_unavailable：排序引擎版本不匹配。');
  }
  const statement = connection.prepare(
    "select icu_sort_key(?, 'zh-CN-u-kn-true-ks-level1') as sort_key",
  );
  return {
    collationVersion: noteCollationVersion,
    sortKey(text: string): Uint8Array {
      const hex: unknown = statement.query(text).getChild('sort_key')?.get(0);
      if (typeof hex !== 'string' || hex.length % 2 !== 0 || !/^[0-9A-F]*$/u.test(hex)) {
        throw new Error('note_catalog_collation_unavailable：排序引擎返回无效键。');
      }
      const key = new Uint8Array(hex.length / 2);
      for (let index = 0; index < key.length; index += 1) {
        key[index] = Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16);
      }
      return key;
    },
    close: () => statement.close(),
  };
}
