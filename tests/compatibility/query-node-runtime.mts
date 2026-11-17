import {createHash, randomUUID} from 'node:crypto';
import {link, mkdir, open, readFile, unlink} from 'node:fs/promises';
import {createRequire} from 'node:module';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createDuckDB, NODE_RUNTIME, VoidLogger} from '@duckdb/duckdb-wasm/blocking';
import {createNoteCollation, noteCollationExtensionSha256}
  from '../../packages/note-query/src/collation.ts';

const root = fileURLToPath(new URL('../../', import.meta.url));
const require = createRequire(import.meta.url);
const cachePath = path.join(os.homedir(),
  '.duckdb/extensions/extensions.duckdb.org/v1.4.3/wasm_eh/icu.duckdb_extension.wasm');
const artifactPath = path.join(root, '.tmp/stages-1-2/query/duckdb/icu.duckdb_extension.wasm');

export interface QueryNodeCacheReceipt {
  readonly path: string;
  readonly sha256: string;
  readonly created: boolean;
}

function errorCode(error: unknown): string | undefined {
  return error instanceof Error && 'code' in error ? String(error.code) : undefined;
}

function verifyBytes(bytes: Uint8Array, source: 'artifact' | 'cache'): void {
  const hash = createHash('sha256').update(bytes).digest('hex');
  if (hash !== noteCollationExtensionSha256) {
    throw new Error(`query_candidate_extension_integrity: ${source} SHA-256 mismatch`);
  }
}

/** Populate only the fixed official loader cache using verified local bytes. */
export async function prepareQueryNodeCache(): Promise<QueryNodeCacheReceipt> {
  const artifact = await readFile(artifactPath);
  verifyBytes(artifact, 'artifact');
  try {
    verifyBytes(await readFile(cachePath), 'cache');
    return {path: cachePath, sha256: noteCollationExtensionSha256, created: false};
  } catch (error) {
    if (errorCode(error) !== 'ENOENT') throw error;
  }

  await mkdir(path.dirname(cachePath), {recursive: true, mode: 0o700});
  const temporaryPath = path.join(path.dirname(cachePath), `.icu-${randomUUID()}.tmp`);
  const file = await open(temporaryPath, 'wx', 0o600);
  let created = false;
  try {
    await file.writeFile(artifact);
    await file.sync();
    await file.close();
    try {
      // Linking publishes complete bytes without replacing a concurrent cache owner.
      await link(temporaryPath, cachePath);
      created = true;
    } catch (error) {
      if (errorCode(error) !== 'EEXIST') throw error;
    }
    verifyBytes(await readFile(cachePath), 'cache');
  } finally {
    await file.close();
    await unlink(temporaryPath);
  }
  return {path: cachePath, sha256: noteCollationExtensionSha256, created};
}

/** Invoke after all candidate runtimes finish when this run created the cache. */
export async function removeCreatedQueryNodeCache(receipt: QueryNodeCacheReceipt): Promise<void> {
  if (!receipt.created) return;
  if (receipt.path !== cachePath || receipt.sha256 !== noteCollationExtensionSha256) {
    throw new Error('query_candidate_extension_cleanup: cache receipt mismatch');
  }
  verifyBytes(await readFile(cachePath), 'cache');
  await unlink(cachePath);
}

/** Uses only official Node bindings and the official versioned cache layout. */
export async function openQueryNodeRuntime() {
  const cache = await prepareQueryNodeCache();
  const engine = await createDuckDB({
    mvp: {mainModule: require.resolve('@duckdb/duckdb-wasm/dist/duckdb-mvp.wasm'),
      mainWorker: require.resolve('@duckdb/duckdb-wasm/dist/duckdb-node-mvp.worker.cjs')},
    eh: {mainModule: require.resolve('@duckdb/duckdb-wasm/dist/duckdb-eh.wasm'),
      mainWorker: require.resolve('@duckdb/duckdb-wasm/dist/duckdb-node-eh.worker.cjs')},
  }, new VoidLogger(), NODE_RUNTIME);
  await engine.instantiate(() => {});
  const connection = engine.connect();
  try {
    // A fully qualified official URL prevents custom repository settings changing the cache identity.
    connection.query("LOAD 'https://extensions.duckdb.org/v1.4.3/wasm_eh/icu.duckdb_extension.wasm'");
    const collation = createNoteCollation(connection);
    return {engine, connection, collation, cache};
  } catch (error) {
    connection.close();
    throw error;
  }
}
