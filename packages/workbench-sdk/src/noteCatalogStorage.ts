import type {NoteCatalogHeader, NoteCatalogRuntime, NotesGateway} from "@research-assistant/data/notes";

export {
  NOTE_CATALOG_COLLATION_VERSION,
  NOTE_CATALOG_UTF8_ORDER_VERSION,
  NOTE_SEARCH_GRAM_VERSION,
  NotesGatewayError,
} from "@research-assistant/data/notes";
export type {NoteCatalogHeader, NoteCatalogRuntime} from "@research-assistant/data/notes";
export type NoteCatalogCommands = Pick<NotesGateway, "pageCatalog">;
export interface BrowserCatalogBody {readonly text: string; readonly foldedText: string; readonly grams: readonly string[]}
export interface BrowserCatalogState {
  readonly generation: number;
  readonly nextOrdinal: number;
  readonly collationVersion: string;
  readonly normalizationVersion: string;
  readonly gramVersion: string;
  readonly searchReady: boolean;
  readonly headersReady?: boolean;
  readonly headerCursor?: string;
  readonly bodyCursor?: string;
  readonly readingTitlesReady?: boolean;
  readonly readingTitleCursor?: string;
  readonly searchMetadataReady?: boolean;
  readonly searchMetadataCursor?: string;
  readonly bodyScopes?: Readonly<Record<string, unknown>>;
  readonly readingTitleScopes?: Readonly<Record<string, unknown>>;
}

export declare const catalogStores: readonly ["catalogHeaders", "catalogBodies", "catalogPostings", "catalogCounts", "catalogState"];
export declare const browserCatalogStores: readonly string[];
export declare const indexedPostingStore: string;
export declare function createCatalogStores(database: IDBDatabase): void;
export declare function createIndexedPostingStore(database: IDBDatabase): void;
export declare function catalogRequest<T = unknown>(request: IDBRequest<T>): Promise<T>;
export declare function catalogTransactionDone(transaction: IDBTransaction): Promise<void>;
export declare function validateNoteCatalogQuery(query: unknown): number;
export declare function queryBrowserNoteCatalogSnapshot(database: IDBDatabase, query: unknown, runtime?: NoteCatalogRuntime): Promise<{
  readonly page: {readonly items: readonly unknown[]; readonly revision: number; readonly nextCursor?: string};
  readonly state: BrowserCatalogState;
}>;
export declare function loadBrowserNoteCatalogRuntime(): Promise<NoteCatalogRuntime>;
export declare function projectNoteCatalogItemHeader(input: {
  readonly item: import("@research-assistant/core/notes").NoteIndexItem;
  readonly metadataText: string;
  readonly ordinal: number;
}, runtime: NoteCatalogRuntime): NoteCatalogHeader;
export declare function noteSearchGrams(value: string): ReadonlySet<string>;
export declare function noteSearchGramDelta(before: ReadonlySet<string>, after: ReadonlySet<string>): {
  readonly added: readonly string[];
  readonly removed: readonly string[];
};
export declare function updateNoteSearchPostingBatch(value: Uint32Array, updates: Iterable<readonly [number, boolean]>): Uint32Array;
export declare function readBrowserCatalogPosting(transaction: IDBTransaction, gram: string): Promise<{readonly value: Uint32Array; readonly legacy: boolean}>;
export declare function readBrowserCatalogPostingCount(transaction: IDBTransaction, gram: string): Promise<number | undefined>;
export declare function writeBrowserCatalogPosting(transaction: IDBTransaction, gram: string, value: Uint32Array, legacy: boolean): void;
export declare function catalogPostingUpdater(transaction: IDBTransaction): {
  (component: number, before: ReadonlySet<string>, after: ReadonlySet<string>): Promise<void>;
  flush(): void;
};
