interface KeyFixture {
  readonly collationVersion: string;
  readonly keys: {text: string; hex: string; reverseHex: string}[];
  readonly forwardOrder: number[];
  readonly reverseOrder: number[];
}

interface CatalogRow {
  readonly generation: number;
  readonly id: string;
  readonly key: ArrayBuffer;
  readonly reverseKey: ArrayBuffer;
}

interface CatalogState {
  readonly id: 'active';
  readonly generation: number;
  readonly version: string;
}

function check(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(`query_indexeddb_contract: ${message}`);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object';
}

function decodeFixture(value: unknown): KeyFixture {
  check(isRecord(value) && typeof value.collationVersion === 'string', 'missing collation identity');
  check(Array.isArray(value.keys) && value.keys.length > 0, 'missing key corpus');
  const keys = value.keys.map((item: unknown) => {
    check(isRecord(item) && typeof item.text === 'string' && typeof item.hex === 'string' &&
      typeof item.reverseHex === 'string', 'invalid key corpus row');
    for (const hex of [item.hex, item.reverseHex]) {
      check(hex.length % 2 === 0 && /^[0-9a-f]*$/iu.test(hex), 'invalid hex key');
    }
    return {text: item.text, hex: item.hex, reverseHex: item.reverseHex};
  });
  const decodeOrder = (order: unknown): number[] => {
    check(Array.isArray(order) && order.length === keys.length, 'missing expected ID order');
    check(order.every(index => Number.isSafeInteger(index) && index >= 0 && index < keys.length),
      'invalid expected ID index');
    check(new Set(order).size === keys.length, 'expected ID order is not a permutation');
    return order as number[];
  };
  return {collationVersion: value.collationVersion, keys,
    forwardOrder: decodeOrder(value.forwardOrder), reverseOrder: decodeOrder(value.reverseOrder)};
}

function binaryKey(hex: string): ArrayBuffer {
  const bytes = new Uint8Array(hex.length / 2);
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16);
  }
  return bytes.buffer;
}

function result<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'));
  });
}

function completed(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    let failure: DOMException | Error | undefined;
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error ?? failure ??
      new DOMException('Transaction aborted', 'AbortError'));
    transaction.onerror = event => {
      const request = event.target instanceof IDBRequest ? event.target : undefined;
      failure ??= transaction.error ?? request?.error ?? new Error('IndexedDB transaction failed');
    };
  });
}

function openDatabase(name: string): Promise<IDBDatabase> {
  const request = indexedDB.open(name, 1);
  request.onupgradeneeded = () => {
    const database = request.result;
    database.createObjectStore('notes', {keyPath: 'id'});
    database.createObjectStore('state', {keyPath: 'id'});
    const keys = database.createObjectStore('keys', {keyPath: ['generation', 'id']});
    keys.createIndex('forward', ['generation', 'key', 'id'], {unique: true});
    keys.createIndex('reverse', ['generation', 'reverseKey', 'id'], {unique: true});
  };
  return result(request);
}

function idForIndex(index: number): string {
  return `note-${String(index).padStart(6, '0')}`;
}

async function readPages(database: IDBDatabase, direction: 'forward' | 'reverse', version: string) {
  const state = await result(database.transaction('state').objectStore('state').get('active')) as CatalogState;
  check(state.version === version, 'note_catalog_order_version');
  const ids: string[] = [];
  let after: IDBValidKey | undefined;
  let cursorReads = 0;
  let pageCount = 0;
  for (;;) {
    const transaction = database.transaction('keys');
    const done = completed(transaction);
    const range = IDBKeyRange.bound(after ?? [state.generation], [state.generation + 1],
      after !== undefined, true);
    const request = transaction.objectStore('keys').index(direction).openCursor(range);
    const page: string[] = [];
    const pageRead = new Promise<void>((resolve, reject) => {
      request.onerror = () => reject(request.error ?? new Error('IndexedDB cursor failed'));
      request.onsuccess = () => {
        try {
          const cursor = request.result;
          if (!cursor) return resolve();
          cursorReads += 1;
          const row = cursor.value as CatalogRow;
          check(row.generation === state.generation, 'cursor crossed generation boundary');
          page.push(row.id);
          after = cursor.key;
          if (page.length === 3) return resolve();
          cursor.continue();
        } catch (error) {
          reject(error);
        }
      };
    });
    await Promise.all([pageRead, done]);
    if (page.length === 0) return {ids, cursorReads, pageCount};
    ids.push(...page);
    pageCount += 1;
  }
}

function same(actual: unknown, expected: unknown, message: string): void {
  check(JSON.stringify(actual) === JSON.stringify(expected), message);
}

/** Run inside the existing browser worker using fixed Node key fixtures. */
export async function runQueryIndexedDbContract(input: unknown) {
  const fixture = decodeFixture(input);
  const name = `ra-migration-query-${crypto.randomUUID()}`;
  let database = await openDatabase(name);
  const rows = fixture.keys.map((key, index): CatalogRow => ({generation: 1, id: idForIndex(index),
    key: binaryKey(key.hex), reverseKey: binaryKey(key.reverseHex)}));
  const notes = fixture.keys.map((key, index) => ({id: idForIndex(index), title: key.text,
    body: `canonical body ${index}`, revision: '9223372036854775807'}));
  const expectedForward = fixture.forwardOrder.map(idForIndex);
  const expectedReverse = fixture.reverseOrder.map(idForIndex);
  try {
    const transaction = database.transaction(['notes', 'keys', 'state'], 'readwrite');
    const done = completed(transaction);
    for (const note of notes) transaction.objectStore('notes').put(note);
    for (const row of rows) transaction.objectStore('keys').put(row);
    transaction.objectStore('state').put({id: 'active', generation: 1, version: fixture.collationVersion});
    await done;
    const forward = await readPages(database, 'forward', fixture.collationVersion);
    const reverse = await readPages(database, 'reverse', fixture.collationVersion);
    same(forward.ids, expectedForward, 'forward keyset order');
    same(reverse.ids, expectedReverse, 'reverse value order with ascending ID ties');
    check(forward.cursorReads === rows.length && reverse.cursorReads === rows.length,
      'keyset pages scanned extra rows');
    try {
      await readPages(database, 'forward', 'incompatible-derived-version');
      throw new Error('version mismatch was accepted');
    } catch (error) {
      check(error instanceof Error && error.message.includes('note_catalog_order_version'),
        'version mismatch diagnostic');
    }

    const interrupted = database.transaction(['keys', 'state'], 'readwrite');
    const aborted = completed(interrupted).catch((error: unknown) => {
      if (!(isRecord(error) && error.name === 'AbortError')) {
        const diagnostic = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
        throw new Error(`query_indexeddb_contract: expected injected AbortError, received ${diagnostic}`, {cause: error});
      }
    });
    for (const row of rows.slice(0, 4)) interrupted.objectStore('keys').put({...row, generation: 2});
    interrupted.objectStore('state').put({id: 'active', generation: 2, version: 'synthetic-next-version'});
    interrupted.abort();
    await aborted;
    const count = await result(database.transaction('keys').objectStore('keys').index('forward')
      .count(IDBKeyRange.bound([2], [3], false, true)));
    check(count === 0, 'interrupted generation left partial keys');
    same((await readPages(database, 'forward', fixture.collationVersion)).ids,
      expectedForward, 'aborted publication changed current generation');

    database.close();
    database = await openDatabase(name);
    same((await readPages(database, 'forward', fixture.collationVersion)).ids, expectedForward, 'cold reopen forward');
    same((await readPages(database, 'reverse', fixture.collationVersion)).ids, expectedReverse, 'cold reopen reverse');
    same(await result(database.transaction('notes').objectStore('notes').getAll()), notes,
      'canonical content changed during derived recovery');

    const nextVersion = `${fixture.collationVersion}/synthetic-next`;
    const publication = database.transaction(['keys', 'state'], 'readwrite');
    const published = completed(publication);
    for (const row of rows) publication.objectStore('keys').put({...row, generation: 2});
    publication.objectStore('state').put({id: 'active', generation: 2, version: nextVersion});
    await published;
    database.close();
    database = await openDatabase(name);
    same((await readPages(database, 'forward', nextVersion)).ids, expectedForward, 'published generation cold reopen');
    same(await result(database.transaction('notes').objectStore('notes').getAll()), notes,
      'publication changed canonical content');
    return {rows: rows.length, pageSize: 3, forwardPages: forward.pageCount, reversePages: reverse.pageCount,
      passed: ['IndexedDB compound binary indexes', 'forward and reverse keyset pages',
        'stable ascending IDs for equal keys', 'bounded cursor reads', 'version mismatch rejection',
        'interrupted generation and publication rollback', 'cold reopen',
        'synthetic generation atomic publication', 'canonical content and precise revisions preserved'],
      pending: ['production catalog cutover', 'archived key-version upgrade and source-write fencing']};
  } finally {
    database.close();
    await result(indexedDB.deleteDatabase(name));
  }
}
