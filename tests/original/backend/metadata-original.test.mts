/** Full original metadata/tests.rs three cases. */
import {expect, test} from 'vitest';
import {LiteratureMetadataPatchSerde, MetadataCandidateFieldDecisionSerde, MetadataCandidateTrustSerde, MetadataRequestV1Serde, MetadataResultV1Serde, MetadataInputV1Serde, MetadataTitleRuleV1Serde, DeferredMetadataPatchV1Serde, MetadataRejectionV1Serde, type MetadataRequestV1, type MetadataInputV1} from '@research-assistant/workbench-backend-sdk/metadata';
import type {JsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';
import {fromValue, toValue, object, text} from './fixture.mts';
test('original_patch_and_decision_serde_keeps_defaults_unknown_fields_and_year_bounds', () => {
  const patch = fromValue(LiteratureMetadataPatchSerde, {fieldName: 'creators', value: [{familyName: ' A ', givenName: ' B ', extra: true}], ignored: 1n}); if (patch.fieldName !== 'creators') throw new Error('unreachable original creators branch'); const creators = patch.value; expect(creators[0].literalName).toBe(''); expect(creators[0].role).toBe('author'); expect(creators[0].familyName).toBe(' A '); expect(text(LiteratureMetadataPatchSerde.encode(patch))).toBe('{"fieldName":"creators","value":[{"familyName":" A ","givenName":" B ","literalName":"","role":"author"}]}');
  for (const value of [null, -2147483648n, 2147483647n]) expect(() => fromValue(LiteratureMetadataPatchSerde, {fieldName: 'issuedYear', value})).not.toThrow(); for (const value of [2147483648n, 1.5, '2026']) expect(() => fromValue(LiteratureMetadataPatchSerde, {fieldName: 'issuedYear', value})).toThrow();
  const decision = fromValue(MetadataCandidateFieldDecisionSerde, {fieldName: ' raw\0 ', choice: 'current', extra: true}); expect(decision.fieldName).toBe(' raw\0 '); expect(decision.choice).toBe('current'); expect(() => fromValue(MetadataCandidateTrustSerde, 'Trusted')).toThrow(); expect(() => fromValue(MetadataCandidateFieldDecisionSerde, {fieldName: 'title'})).toThrow();
});
test('strict_public_requests_exclude_core_observations_but_keep_original_nested_tolerance', () => {
  const request: MetadataRequestV1 = {kind: 'update', itemId: ' raw\0ID ', patch: {fieldName: 'title', value: '  title  '}}, original = object(toValue(MetadataRequestV1Serde, request)); expect(fromValue(MetadataRequestV1Serde, original)).toEqual(request);
  for (const field of ['current', 'header', 'doi', 'sql', 'steps', 'transaction']) {const invalid = structuredClone(original); invalid[field] = {}; expect(() => fromValue(MetadataRequestV1Serde, invalid)).toThrow();}
  expect(() => fromValue(MetadataRequestV1Serde, {kind: 'fieldsApply', candidateId: '', decisions: [{fieldName: 'title', choice: 'candidate', extra: 'old-tolerance'}], candidateTrust: 'reviewable'})).not.toThrow(); expect(() => fromValue(MetadataResultV1Serde, {kind: 'done', item: {}})).toThrow(); expect(toValue(MetadataResultV1Serde, {kind: 'done'})).toEqual({kind: 'done'});
});
test('internal_echoes_and_deferred_shapes_are_closed_without_creating_a_generic_step_language', () => {
  const input: MetadataInputV1 = {kind: 'reject', input: {candidateId: 'raw', importResultId: ''}}, original = object(toValue(MetadataInputV1Serde, input)); expect(fromValue(MetadataInputV1Serde, original)).toEqual(input); expect(object(original.input).importResultId).toBe('');
  const mutations: readonly ((v: Record<string, JsonValue>) => void)[] = [v => {object(v.input).draftJson = 'not-needed';}, v => {object(v.input).steps = [];}, v => {object(v.input).candidateId = null;}, v => {v.extra = true;}]; for (const mutate of mutations) {const invalid = structuredClone(original); mutate(invalid); expect(() => fromValue(MetadataInputV1Serde, invalid)).toThrow();}
  expect(() => fromValue(MetadataTitleRuleV1Serde, 'lowercase-ascii')).toThrow(); expect(() => fromValue(DeferredMetadataPatchV1Serde, {status: 'rejected', error: {kind: 'emptyTitle', private: 1n}})).toThrow(); expect(() => fromValue(MetadataRejectionV1Serde, {kind: 'notFound', sql: 'private'})).toThrow();
});
