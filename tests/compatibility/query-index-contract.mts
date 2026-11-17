import assert from 'node:assert/strict';
import {mkdir, mkdtemp, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {fileURLToPath} from 'node:url';
import {noteReverseKey} from '../../packages/note-query/src/order-keys.ts';
import {openQueryNodeRuntime} from './query-node-runtime.mts';

const root = fileURLToPath(new URL('../../', import.meta.url));
const directory = path.join(root, '.tmp/stages-1-2/query');
await mkdir(directory, {recursive: true});
const run = await mkdtemp(path.join(directory, 'catalog-'));
const databasePath = path.join(run, 'catalog.sqlite');
const {connection, collation} = await openQueryNodeRuntime();
let generatedKeys = 0;
function sortKey(text: string): Uint8Array {
  generatedKeys += 1;
  return collation.sortKey(text);
}

const rows = ['笔记10', 'ÉCOLE', 'ecole', '笔记02', '笔记2', '阿', '中', 'a\0z', 'ab', '',
  '😀', 'i\u0307'].map((title, index) => ({id: `note-${String(index).padStart(3, '0')}`,
  title, body: `canonical body ${index}`, revision: '9223372036854775807'}));
let database = new DatabaseSync(databasePath);
database.exec(`
  pragma journal_mode=WAL;
  pragma synchronous=FULL;
  create table notes(id text primary key collate binary, title text, body text, revision text);
  create table state(id integer primary key check(id=1), version text, generation integer);
  create table keys(generation integer, id text collate binary, key blob, reverse_key blob,
    primary key(generation,id)) without rowid;
  create index keys_forward on keys(generation,key,id);
  create index keys_reverse on keys(generation,reverse_key,id);
`);
const insertNote = database.prepare('insert into notes values(?,?,?,?)');
for (const row of rows) insertNote.run(row.id, row.title, row.body, row.revision);
const insertKey = database.prepare('insert into keys values(?,?,?,?)');
for (const row of rows) {
  const key = sortKey(row.title);
  insertKey.run(1, row.id, key, noteReverseKey(key));
}
database.prepare('insert into state values(1,?,1)').run(collation.collationVersion);
const canonicalBefore = JSON.stringify(database.prepare('select * from notes order by id').all());

function readPages(direction: 'forward' | 'reverse'): string[] {
  const column = direction === 'forward' ? 'key' : 'reverse_key';
  const ids: string[] = [];
  let afterKey = new Uint8Array();
  let afterId = '';
  let first = true;
  for (;;) {
    const query = first
      ? `select id,${column} as key from keys where generation=? order by ${column},id limit 3`
      : `select id,${column} as key from keys where generation=? and (${column},id)>(?,?)
         order by ${column},id limit 3`;
    const state = database.prepare('select generation from state where id=1').get();
    assert.ok(state);
    const page = first ? database.prepare(query).all(state.generation!)
      : database.prepare(query).all(state.generation!, afterKey, afterId);
    if (page.length === 0) return ids;
    for (const row of page) {
      assert.equal(typeof row.id, 'string');
      ids.push(String(row.id));
    }
    const last = page.at(-1)!;
    assert.ok(last.key instanceof Uint8Array);
    afterKey = last.key;
    afterId = String(last.id);
    first = false;
  }
}

const expected = rows.map(row => ({...row, key: collation.sortKey(row.title)}));
function expectedIds(direction: 'forward' | 'reverse'): string[] {
  return [...expected].sort((left, right) => {
    const order = Buffer.compare(left.key, right.key);
    return (direction === 'reverse' ? -order : order) ||
      (left.id < right.id ? -1 : left.id > right.id ? 1 : 0);
  }).map(row => row.id);
}
const callsBeforeReads = generatedKeys;
assert.deepEqual(readPages('forward'), expectedIds('forward'));
assert.deepEqual(readPages('reverse'), expectedIds('reverse'));
assert.equal(generatedKeys, callsBeforeReads);
for (const column of ['key', 'reverse_key']) {
  const plan = database.prepare(`explain query plan select id from keys where generation=?
    and (${column},id)>(?,?) order by ${column},id limit 3`).all(1, new Uint8Array(), '');
  assert.ok(plan.some(row => String(row.detail).includes('USING COVERING INDEX')));
  assert.ok(plan.every(row => !String(row.detail).includes('TEMP B-TREE')));
}

// A synthetic next generation exercises transaction publication and rollback.
// This does not claim compatibility with the archived ICU4X binary key format.
database.exec('begin immediate');
try {
  for (const row of rows.slice(0, 4)) {
    const key = sortKey(row.title);
    insertKey.run(2, row.id, key, noteReverseKey(key));
  }
  throw new Error('injected key-build interruption');
} catch (error) {
  database.exec('rollback');
  assert.match(String(error), /injected key-build interruption/u);
}
assert.equal(database.prepare('select count(*) as count from keys where generation=2').get()?.count, 0);
assert.equal(database.prepare('select generation from state').get()?.generation, 1);
assert.deepEqual(readPages('forward'), expectedIds('forward'));
database.close();
database = new DatabaseSync(databasePath);
assert.deepEqual(readPages('forward'), expectedIds('forward'));
assert.deepEqual(readPages('reverse'), expectedIds('reverse'));
assert.equal(JSON.stringify(database.prepare('select * from notes order by id').all()), canonicalBefore);
assert.equal(database.prepare('select version from state').get()?.version, collation.collationVersion);

// One metadata update generates one pair of derived order keys.
const changed = rows[0]!;
const beforeUpdate = generatedKeys;
database.exec('begin immediate');
database.prepare('update notes set title=? where id=?').run('笔记3', changed.id);
const updatedKey = sortKey('笔记3');
database.prepare('update keys set key=?,reverse_key=? where generation=1 and id=?')
  .run(updatedKey, noteReverseKey(updatedKey), changed.id);
database.exec('commit');
assert.equal(generatedKeys, beforeUpdate + 1);
const canonicalAfter = database.prepare('select * from notes where id=?').get(changed.id);
assert.equal(canonicalAfter?.body, changed.body);
assert.equal(canonicalAfter?.revision, changed.revision);
database.close();
collation.close();
connection.close();
const result = {databasePath, rows: rows.length,
  passed: ['SQLite BLOB persistent keys', 'forward and reverse keyset pages',
    'stable ascending ID ties in both directions', 'covering indexes without temporary sorting',
    'zero key generation during reads', 'interrupted derived build rolls back',
    'cold reopen preserves keys and canonical bytes', 'incremental title update generates one key'],
  pending: ['production catalog cutover', 'archived key-version upgrade',
    'browser IndexedDB parity', 'successful generation publication with production recovery fencing']};
await writeFile(path.join(directory, 'index-result.json'), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result));
