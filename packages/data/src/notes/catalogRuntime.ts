export const NOTE_CATALOG_COLLATION_VERSION = "duckdb-wasm-1.32.0/icu-66.1/zh-CN/kn-primary/hex-bytes/v1";
/** Pure projection port. Adapters persist the versions beside derived indexes;
 * these versions never replace document revisions or confer resource access. */
export interface NoteCatalogRuntime {
  readonly collationVersion: string;
  readonly normalizationVersion: string;
  sortKey(text: string): Uint8Array;
  readonly sortKeyAsync?: (text: string) => Promise<Uint8Array>;
  readonly prepareSortKeys?: (texts: readonly string[]) => Promise<void>;
  reverseKey(key: Uint8Array): Uint8Array;
  fold(text: string): string;
  terms(text: string): readonly string[];
  displayTitle(body: string, quote: string, fallback: string): string;
}
