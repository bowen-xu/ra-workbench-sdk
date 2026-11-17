import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile, writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

interface CandidateCollator {
  compare(left: string, right: string): number;
  sortKey(text: string): string;
}

const root = fileURLToPath(new URL('../../', import.meta.url));
const directory = path.join(root, '.tmp/stages-1-2/query');
const archive = await readFile(path.join(directory, 'ilib-15.0.0.tgz'));
assert.equal(createHash('sha512').update(archive).digest('base64'),
  'UovnbEj5VnrZBGfy+o2JMh5xHI7HiGCDi6V8mm2MO0WvgyMlzFk0R5TXqgMsIv8MH5ryzliGoQ9BV4vrXz2CKg==');
const require = createRequire(import.meta.url);
const Collator = require(path.join(directory, 'ilib/package/lib/Collator.js')) as
  new (options: Record<string, string | boolean>) => CandidateCollator;
const options = {locale: 'zh-Hans-CN', sensitivity: 'primary', usage: 'search', useNative: false};
const numeric = new Collator({...options, numeric: true});
const lexical = new Collator({...options, numeric: false});
const failures = [
  {contract: 'Chinese prefix precedes numeric suffix', left: '阿10', right: '中2',
    expectedSign: -1, actualSign: Math.sign(numeric.compare('阿10', '中2'))},
  {contract: 'keys distinguish Chinese primary weights', left: '阿', right: '中',
    expectedEqual: false, actualEqual: numeric.sortKey('阿') === numeric.sortKey('中')},
  {contract: 'keys retain trailing primary letters', left: '笔记2a', right: '笔记2b',
    expectedEqual: false, actualEqual: numeric.sortKey('笔记2a') === numeric.sortKey('笔记2b')},
  {contract: 'disabling numeric still preserves numeric ordering', left: '笔记2', right: '笔记10',
    expectedSign: -1, actualSign: Math.sign(lexical.compare('笔记2', '笔记10'))},
];
assert.equal(failures[0]?.actualSign, 1);
assert.equal(failures[1]?.actualEqual, true);
assert.equal(failures[2]?.actualEqual, true);
assert.equal(failures[3]?.actualSign, 1);
const result = {package: 'ilib', version: '15.0.0', options,
  sourceRevision: '572c0b96a653449bd22ea518d7cd25f8fd76ad49',
  decision: 'rejected for required indexed Chinese numeric primary ordering', failures};
await writeFile(path.join(directory, 'ilib-result.json'), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result));
