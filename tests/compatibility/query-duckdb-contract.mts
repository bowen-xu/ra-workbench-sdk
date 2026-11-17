import assert from 'node:assert/strict';
import {mkdir, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {performance} from 'node:perf_hooks';
import {fileURLToPath} from 'node:url';
import {Collator, CollatorStrength, Locale} from 'icu';
import {noteCollationExtensionSha256}
  from '../../packages/note-query/src/collation.ts';
import {noteReverseKey} from '../../packages/note-query/src/order-keys.ts';
import {openQueryNodeRuntime} from './query-node-runtime.mts';

const root = fileURLToPath(new URL('../../', import.meta.url));
const extension = path.join(root, '.tmp/stages-1-2/query/duckdb/icu.duckdb_extension.wasm');
const started = performance.now();
const {connection, collation, cache} = await openQueryNodeRuntime();
const initializationMs = performance.now() - started;
const key = (text: string): Buffer => Buffer.from(collation.sortKey(text));
assert.ok(Buffer.compare(key('笔记2'), key('笔记10')) < 0);
assert.ok(Buffer.compare(key('阿'), key('中')) < 0);
assert.deepEqual(key('ÉCOLE'), key('ecole'));
assert.deepEqual(key('é'), key('e\u0301'));
assert.deepEqual(key('a\0b'), key('ab'));
assert.ok(Buffer.compare(key('a\0z'), key('ab')) > 0);
assert.deepEqual(key('笔记02'), key('笔记2'));

const corpus = [...new Set(['', '\0', 'a', 'A', 'a\0z', 'a\0b', 'ab', 'a b', 'a-b',
  'ÉCOLE', 'ecole', 'é', 'e\u0301', 'İ', 'i\u0307', 'Οσ', 'ΟΣ', 'ος',
  '阿', '中', '重', '重庆', '长安', '张', '😀', '👩‍🔬', '\u{1fae8}', '\u{2ebf0}',
  ...['笔记', '阿', '中', 'a', '章', ''].flatMap(prefix =>
    ['0', '00', '1', '2', '02', '9', '10', '11', '100', '１２', '١٢'].flatMap(number =>
      ['', 'a', 'b', '章'].map(suffix => `${prefix}${number}${suffix}`))),
])];
const generationStarted = performance.now();
const keys = corpus.map(key);
const generationMs = performance.now() - generationStarted;
const comparison = new Collator(Locale.fromString('zh-CN-u-kn-true'),
  {strength: CollatorStrength.Primary});
const differences: {left: string; right: string; candidate: number; reference: number}[] = [];
let checkedPairs = 0;
let differingPairs = 0;
for (let left = 0; left < corpus.length; left += 1) {
  for (let right = left + 1; right < corpus.length; right += 1) {
    const candidate = Math.sign(Buffer.compare(keys[left]!, keys[right]!));
    const reference = Math.sign(comparison.compare(corpus[left]!, corpus[right]!));
    if (candidate !== reference) {
      differingPairs += 1;
      if (differences.length < 20) {
        differences.push({left: corpus[left]!, right: corpus[right]!, candidate, reference});
      }
    }
    checkedPairs += 1;
  }
}
const idTies = ['c', 'a', 'b'].map(id => ({id, key: key('ÉCOLE')}));
assert.deepEqual([...idTies].sort((left, right) =>
  Buffer.compare(left.key, right.key) || left.id.localeCompare(right.id)).map(row => row.id),
['a', 'b', 'c']);
const ordered = [...keys].sort(Buffer.compare);
const reverseOrdered = [...keys].sort((left, right) =>
  Buffer.compare(noteReverseKey(left), noteReverseKey(right)));
assert.deepEqual(reverseOrdered, [...ordered].reverse());
const result = {package: '@duckdb/duckdb-wasm', version: '1.32.0',
  duckdb: 'v1.4.3', node: process.version, collationVersion: collation.collationVersion,
  extensionSha256: noteCollationExtensionSha256, nodeExtensionCache: cache,
  initializationMs, generationMs,
  corpusSize: corpus.length, checkedPairs, comparisonReference: 'icu4x-2.4.0', differingPairs, differences,
  passed: ['Chinese numeric primary keys', 'canonical equivalence', 'embedded NUL is not truncated',
    'leading zero equality', 'stable ID tie ordering', 'reverse binary ordering'],
  pending: ['browser byte parity', 'production SQLite and IndexedDB catalog cutover',
    'production rebuild recovery']};
collation.close();
connection.close();
await mkdir(path.dirname(extension), {recursive: true});
await writeFile(path.join(root, '.tmp/stages-1-2/query/duckdb-result.json'),
  JSON.stringify(result, null, 2) + '\n');
await writeFile(path.join(root, '.tmp/stages-1-2/query/duckdb-keys.json'),
  JSON.stringify({collationVersion: collation.collationVersion,
    extensionSha256: noteCollationExtensionSha256,
    keys: corpus.map((text, index) => ({text, hex: keys[index]!.toString('hex'),
      reverseHex: Buffer.from(noteReverseKey(keys[index]!)).toString('hex')})),
    forwardOrder: corpus.map((_, index) => index).sort((left, right) =>
      Buffer.compare(keys[left]!, keys[right]!) || left - right),
    reverseOrder: corpus.map((_, index) => index).sort((left, right) =>
      -Buffer.compare(keys[left]!, keys[right]!) || left - right),
  }, null, 2) + '\n');
console.log(JSON.stringify(result));
