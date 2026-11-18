/** Original candidate_contracts/tests.rs complete four cases. */
import {expect, test} from 'vitest';
import * as c from '@research-assistant/workbench-backend-sdk/candidate-contracts';
import {defineSerde} from '@research-assistant/workbench-backend-sdk/serde';
import {fromValue, toValue, object, array} from './fixture.mts';
test('template_snapshot_keeps_exact_identity_and_required_claim_ids', () => {
  const value = {templateResourceId: 'template', templateResourceRevision: 2n, fields: [{id: 'question', title: '问题', question: '哪一个问题？', claimIds: []}]}; expect(toValue(c.PaperTemplateSnapshotSerde, fromValue(c.PaperTemplateSnapshotSerde, structuredClone(value)))).toEqual(value);
  for (const extra of [{portraitCandidateId: 'portrait', portraitRevision: 1n}, {extra: true}]) expect(() => fromValue(c.PaperTemplateSnapshotSerde, Object.assign(structuredClone(value), extra))).toThrow(); const missing = object(structuredClone(value)); delete object(array(missing.fields)[0]).claimIds; expect(() => fromValue(c.PaperTemplateSnapshotSerde, missing)).toThrow();
});
test('original_optional_fields_keep_null_and_omission_behavior', () => {
  const value = {kind: 'paper_overview_unit_v1', schemaVersion: 1n, profileId: 'generic_overview_v1', profileRefs: null, paperTemplate: null, fields: [{field: 'question', status: 'filled', statements: [{id: 's', text: 'text', epistemicRole: 'uncertain', evidenceItemIds: [], evidenceQuotes: null}]}]}, payload = fromValue(c.PaperOverviewPayloadSerde, value), encoded = object(toValue(c.PaperOverviewPayloadSerde, payload)); expect(Object.hasOwn(encoded, 'profileRefs') || Object.hasOwn(encoded, 'paperTemplate')).toBe(false); expect(Object.hasOwn(object(array(object(array(encoded.fields)[0]).statements)[0]), 'evidenceQuotes')).toBe(false);
  const portrait = fromValue(c.PaperPortraitPayloadSerde, {kind: 'paper_portrait_v1', schemaVersion: 1n, coverage: 'selected excerpts', claims: [], template: []}); expect(Object.hasOwn(object(toValue(c.PaperPortraitPayloadSerde, portrait)), 'customDimensions')).toBe(false);
});
test('pure_rejection_preserves_original_display_and_closed_wire', () => {
  const errors: readonly c.CandidateValidationError[] = [{kind: 'invalidInput', detail: '原原因'}, {kind: 'validation', detail: {path: '$.kind', message: '目标不匹配'}}]; for (const error of errors) {const value = object(toValue(c.CandidateValidationErrorSerde, error)); expect(fromValue(c.CandidateValidationErrorSerde, structuredClone(value))).toEqual(error); value.body = 'not a diagnostic field'; expect(() => fromValue(c.CandidateValidationErrorSerde, value)).toThrow();}
  expect(c.candidateValidationErrorMessage({kind: 'invalidInput', detail: '原原因'})).toBe('原原因'); expect(c.candidateValidationErrorMessage({kind: 'validation', detail: {path: '$.kind', message: '目标不匹配'}})).toBe('$.kind: 目标不匹配');
});
test('evidence_wire_retains_order_duplicate_keys_and_exact_unicode_quotes', () => {
  const value = [{citationKey: 'E1', quoteExact: 'first'}, {citationKey: 'E1', quoteExact: '原文🙂\r\n  exact'}], codec = defineSerde<readonly c.EvidenceQuote[]>({kind: 'array', item: c.EvidenceQuoteSerde.shape}), evidence = fromValue(codec, structuredClone(value)); expect(evidence).toHaveLength(2); expect(Buffer.from(evidence[1].quoteExact)).toEqual(Buffer.from('原文🙂\r\n  exact')); expect(toValue(codec, evidence)).toEqual(value); expect(() => fromValue(c.EvidenceQuoteSerde, {citationKey: 'E1', quoteExact: 'text', unknown: 1n})).toThrow();
});
