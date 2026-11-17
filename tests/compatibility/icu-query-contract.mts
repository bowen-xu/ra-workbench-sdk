import assert from 'node:assert/strict';
import {mkdir, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {Collator, CollatorStrength, Locale, CaseMapper} from 'icu';

const root = fileURLToPath(new URL('../../', import.meta.url));
const locale = Locale.fromString('zh-CN-u-kn-true');
const collator = new Collator(locale, {strength: CollatorStrength.Primary});
assert.ok(collator.compare('笔记2', '笔记10') < 0);
assert.ok(collator.compare('阿', '中') < 0);
assert.equal(collator.compare('ÉCOLE', 'ecole'), 0);
assert.equal(collator.compare('é', 'e\u0301'), 0);
assert.equal(collator.compare('a\u0000b', 'a\u0000b'), 0);
const mapper = new CaseMapper();
const rootLocale = Locale.fromString('und');
assert.equal(mapper.lowercase('İ ΟΣ', rootLocale), 'i\u0307 ος');
const methods = Object.getOwnPropertyNames(Collator.prototype);
assert.equal(methods.some(name => /sort.?key/i.test(name)), false);

const result = {package: 'icu', version: '2.4.0', node: process.version,
  sourceRevision: '031d9e89f6a3fd26a14491e090729d46094328fd',
  passed: ['Chinese pinyin order', 'numeric order', 'primary strength',
    'canonical equivalence', 'embedded NUL', 'root lowercase with final sigma'],
  persistentSortKey: {status: 'missing-public-api', exportedMethods: methods},
  selectionStatus: 'comparison validated; persisted sort-key replacement pending'};
const directory = path.join(root, '.tmp/stages-1-2/query');
await mkdir(directory, {recursive: true});
await writeFile(path.join(directory, 'result.json'), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result));
