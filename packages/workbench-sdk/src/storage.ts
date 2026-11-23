/** Return Core's currently selected Storage instance. Existing reads, writes
 * and errors are unchanged; a captured object retains its original owner
 * after another runtime is selected. This does not expose runtime selection. */
class MemoryStorage implements Storage {
  private readonly values = new Map<string, string>();
  get length(): number {return this.values.size;}
  clear(): void {this.values.clear();}
  getItem(key: string): string | null {return this.values.get(key) ?? null;}
  key(index: number): string | null {return [...this.values.keys()][index] ?? null;}
  removeItem(key: string): void {this.values.delete(key);}
  setItem(key: string, value: string): void {this.values.set(key, value);}
}
const memoryStorage = new MemoryStorage();
/** Standalone SDK fallback. The Electron/Webhost facade replaces this module
 * with the App-selected owner; direct package consumers use browser storage. */
export function getAppStorage(): Storage {
  try {
    const candidate = (globalThis as {readonly localStorage?: Storage}).localStorage
      ?? (globalThis as {readonly window?: {readonly localStorage?: Storage}}).window?.localStorage;
    if (candidate !== undefined) return candidate;
  } catch { /* unavailable storage falls through to the isolated memory owner */ }
  return memoryStorage;
}

/** Persistence belongs to the captured Storage owner. */
export interface StoragePersistence {
  readonly backend: "IndexedDB";
  readonly pending: boolean;
  readonly error: Error | undefined;
  readonly resetting: boolean;
  flush(): Promise<void>;
  assertCurrent?(): Promise<void>;
  retry(): Promise<void>;
  reset(beforeClear?: () => void): Promise<void>;
  subscribe(changed: () => void): () => void;
  close(): void;
}

export function storagePersistence(_storage: Storage): StoragePersistence | undefined {return undefined;}
export async function flushStorage(_storage: Storage): Promise<void> {}
