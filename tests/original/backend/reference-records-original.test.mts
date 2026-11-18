/** Four missing full reference_records/tests.rs cases; ten exact messages remain existing full test. */
import {expect, test} from 'vitest';
import * as r from '@research-assistant/workbench-backend-sdk/reference-records';
import {defineSerde} from '@research-assistant/workbench-backend-sdk/serde';
import {encodeCanonicalJsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';
import {fromValue, toValue, object, text, errorMessage} from './fixture.mts';
import {draft} from './reference-records-original-fixture.mts';
import {REFERENCE_DRAFT_JSON} from './reading-original-resources.mts';
test('original_draft_json_order_nulls_and_full_i64_are_preserved', () => {
  const original = draft(); expect(text(r.ReferenceRecordDraftSerde.encode(original))).toBe(REFERENCE_DRAFT_JSON); const value = object(toValue(r.ReferenceRecordDraftSerde, original)); delete value.fields; delete value.usageSummary; delete value.id; value.futureField = true; const decoded = fromValue(r.ReferenceRecordDraftSerde, structuredClone(value)); expect(decoded.id).toBeNull(); expect(decoded.fields).toEqual([]); expect(decoded.usageSummary).toBe(''); value.fields = null; expect(() => fromValue(r.ReferenceRecordDraftSerde, value)).toThrow();
});
test('original_record_only_skips_the_three_nullable_output_fields', () => {
  const value = {id: 'r', citingPaperId: 'p', sourceAnchorId: 'a', rawText: 'raw', fields: [], parseState: 'future', identityState: 'future', matchedItemId: null, semanticState: 'future', usageKind: null, usageSummary: ' ', usageAnchorId: null, provenanceKind: 'future', revision: 9223372036854775807n, createdAt: 'created', updatedAt: 'updated', ignored: 1n}, record = fromValue(r.ReferenceRecordSerde, value), expected = object({id: 'r', citingPaperId: 'p', sourceAnchorId: 'a', rawText: 'raw', fields: [], parseState: 'future', identityState: 'future', semanticState: 'future', usageSummary: ' ', provenanceKind: 'future', revision: 9223372036854775807n, createdAt: 'created', updatedAt: 'updated'}); expect(toValue(r.ReferenceRecordSerde, record)).toEqual(expected); for (const key of ['matchedItemId', 'usageKind', 'usageAnchorId']) expected[key] = ''; expect(toValue(r.ReferenceRecordSerde, fromValue(r.ReferenceRecordSerde, structuredClone(expected)))).toEqual(expected);
});
test('original_struct_names_and_required_field_diagnostics_are_unchanged', () => {
  for (const [codec, name] of [[r.ReferenceMetadataFieldSerde, 'ReferenceMetadataField'], [r.ReferenceRecordDraftSerde, 'ReferenceRecordDraft'], [r.ReferenceRecordSerde, 'ReferenceRecord']] as const) expect(errorMessage(() => fromValue(codec, false))).toBe(`invalid type: boolean \`false\`, expected struct ${name}`);
  expect(errorMessage(() => fromValue(r.ReferenceMetadataFieldSerde, {name: 'title', value: 'v', sourceKind: 'human'}))).toBe('missing field `confirmedByUser`');
});
test('stored_field_codec_is_structural_and_does_not_run_write_policy', () => {
  const raw = encodeCanonicalJsonValue([{name: 'unknown', value: 'x'.repeat(2001), sourceKind: 'unknown', confirmedByUser: true, futureField: null}, {name: 'unknown', value: 'duplicate', sourceKind: 'ai_inference', confirmedByUser: true}]), codec = defineSerde<readonly r.ReferenceMetadataField[]>({kind: 'array', item: r.ReferenceMetadataFieldSerde.shape}), fields = codec.decode(raw); expect(fields).toHaveLength(2); expect(fields[0].name).toBe('unknown'); expect(Buffer.byteLength(fields[0].value)).toBe(2001); expect(fields[1].sourceKind).toBe('ai_inference'); expect(() => codec.decode(Buffer.from('null'))).toThrow();
});
