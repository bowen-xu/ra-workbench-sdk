/** Complete original note_document.rs legacy wire test. */
import {expect, test} from 'vitest';
import {NoteDocumentSerde} from '@research-assistant/workbench-backend-sdk/note-document';
import {decodeJsonValue, fromValue, toValue, object, array, text} from './fixture.mts';
test('original_note_shapes_keep_legacy_title_defaults_type_name_and_extra_fields', () => {
  const original = '{"schemaVersion":1,"pageId":"page","blocks":[{"id":"block","type":"paragraph","props":{},"content":{"items":[],"kind":"inline"},"children":[]}]}', document = NoteDocumentSerde.decode(Buffer.from(original)); expect(document.title).toBeNull(); expect(text(NoteDocumentSerde.encode(document))).toBe(original);
  const value = object(decodeJsonValue(Buffer.from(original))); value.legacyExtra = true; object(array(value.blocks)[0]).legacyExtra = true; expect(fromValue(NoteDocumentSerde, structuredClone(value))).toEqual(document); value.title = '标题'; const titled = fromValue(NoteDocumentSerde, value); expect(titled.title).toBe('标题'); expect(object(array(object(toValue(NoteDocumentSerde, titled)).blocks)[0]).type).toBe('paragraph');
});
