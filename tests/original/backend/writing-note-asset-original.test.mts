/** Both original writing_note_asset.rs tests. */
import {expect, test} from 'vitest';
import {NoteAssetSerde, ImportInputSerde} from '@research-assistant/workbench-backend-sdk/writing-note-asset';
import {writingNoteAssetPath} from '@research-assistant/workbench-backend-sdk/resource-path';
import {fromValue, toValue} from './fixture.mts';
test('original_result_and_metadata_only_input_keep_wire_fields', () => {
  const value = {assetId: 'id', displayName: 'paper.pdf', mimeType: 'application/pdf'}, json = toValue(NoteAssetSerde, value); expect(json).toEqual({assetId: 'id', displayName: 'paper.pdf', mimeType: 'application/pdf'}); expect(fromValue(NoteAssetSerde, json)).toEqual(value); expect(() => ImportInputSerde.decode(Buffer.from('{"displayName":"a","mimeType":"text/plain","byteSize":1,"bytes":[1]}'))).toThrow();
});
test('original_resource_path_retains_uuid_spelling_and_rejects_traversal', () => {
  const id = 'AAAAAAAA-BBBB-4CCC-8DDD-EEEEEEEEEEEE'; expect(writingNoteAssetPath(id)).toBe(`.ranote-assets/${id}`); expect(() => writingNoteAssetPath('../main.tex')).toThrow();
});
