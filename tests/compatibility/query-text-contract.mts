import assert from 'node:assert/strict';
import {createNoteTextProjection} from '../../packages/note-query/src/text.ts';
import {noteReverseKey} from '../../packages/note-query/src/order-keys.ts';

const projection = createNoteTextProjection();
assert.deepEqual(projection.queryTerms('\uFEFF中 文 A*a  İ ΟΣ\u0085 x\0y'),
  ['中', '文', 'a*a', 'i\u0307', 'ος\u0085', 'x\0y']);
const thirtyTwo = Array.from({length: 32}, (_, index) => String(index)).join(' ');
assert.equal(projection.queryTerms(`${thirtyTwo} 0`).length, 32);
assert.throws(() => projection.queryTerms(`${thirtyTwo} new`),
  /note_catalog_search_invalid：搜索词数量过多。/u);
assert.throws(() => projection.queryTerms('中'.repeat(171)),
  /note_catalog_search_invalid：搜索词过长。/u);
assert.throws(() => projection.queryTerms(' '.repeat(4097)),
  /note_catalog_search_invalid：搜索文本超过安全长度。/u);
assert.equal(projection.displayTitle(' \n\uFEFF正文\n尾行', '摘录', '标题'), '正文');
assert.equal(projection.displayTitle('\n', '摘录\n尾行', '标题'), '摘录');
assert.equal(projection.displayTitle('', '', '标题'), '标题');
assert.equal(projection.displayTitle(`${'a'.repeat(99)}😀`, '', ''), 'a'.repeat(99));
assert.equal(projection.displayTitle(`${'a'.repeat(98)}😀`, '', ''), `${'a'.repeat(98)}😀`);
for (const malformed of ['\ud800', '\udfff', `a\ud800b`]) {
  assert.throws(() => projection.fold(malformed), /note_catalog_text_invalid：文本包含未配对的 Unicode surrogate。/u);
  assert.throws(() => projection.queryTerms(malformed), /note_catalog_text_invalid：文本包含未配对的 Unicode surrogate。/u);
  assert.throws(() => projection.displayTitle(malformed, '', ''), /note_catalog_text_invalid：文本包含未配对的 Unicode surrogate。/u);
}
const values = [[], [0], [0, 0], [1], [255]].map(value => new Uint8Array(value));
for (let index = 1; index < values.length; index += 1) {
  assert.ok(Buffer.compare(noteReverseKey(values[index - 1]!), noteReverseKey(values[index]!)) > 0);
}
console.log(JSON.stringify({normalizationVersion: projection.normalizationVersion,
  passed: ['original Rust text contracts', 'UTF8 bounds', 'UTF16 scalar title bounds',
    'reversed binary prefix and zero ordering']}));
