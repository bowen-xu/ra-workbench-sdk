/** Remaining three original context_metadata/tests.rs cases; typed payload case is complete in existing contracts. */
import {expect, test} from 'vitest';
import {ContextMetadataInputV1Serde, ContextMetadataRequestV1Serde, ContextMetadataOutcomeV1Serde, ContextMetadataDecisionV1Serde, type ContextMetadataOutcomeV1} from '@research-assistant/workbench-backend-sdk/context-metadata';
import {CatalogInputSerde, CatalogOutputSerde, catalogInputOperation, catalogOutputOperation, type CatalogInput, type CatalogOutput} from '@research-assistant/workbench-backend-sdk/catalog';
import {fromValue, toValue, object} from './fixture.mts';
test('request_and_result_keep_compact_body_bytes_and_complete_input_echo', () => {
  const input = {cborBase64: 'ZXhhY3Q='}, outcome: ContextMetadataOutcomeV1 = {input: {...input}, decision: {status: 'projected', bodyJson: '{"creators":[],"identifiers":[],"title":" α ","year":null}'}}, encoded = object(toValue(ContextMetadataOutcomeV1Serde, outcome)); expect(encoded.input).toEqual({cborBase64: 'ZXhhY3Q='}); expect(object(encoded.decision).status).toBe('projected'); expect(fromValue(ContextMetadataOutcomeV1Serde, encoded)).toEqual(outcome); expect(outcome.input).toEqual(input);
});
test('named_catalog_variants_preserve_their_operation_and_reject_extra_fields', () => {
  const input: CatalogInput = {kind: 'projectContextMetadata', input: {cborBase64: 'ZXhhY3Q='}}; expect(catalogInputOperation(input)).toBe('projectContextMetadata'); const wire = object(toValue(CatalogInputSerde, input)); expect(wire).toEqual({kind: 'projectContextMetadata', input: {cborBase64: 'ZXhhY3Q='}}); expect(fromValue(CatalogInputSerde, wire)).toEqual(input);
  const outcome: ContextMetadataOutcomeV1 = {input: {cborBase64: 'ZXhhY3Q='}, decision: {status: 'rejected', reason: 'invalidBase'}}, output: CatalogOutput = {kind: 'contextMetadata', outcome}; expect(catalogOutputOperation(output)).toBe('projectContextMetadata'); const encoded = object(toValue(CatalogOutputSerde, output)); expect(encoded.kind).toBe('contextMetadata'); expect(fromValue(CatalogOutputSerde, encoded)).toEqual(output);
  for (const field of ['sql', 'database', 'transaction', 'path']) {const request = structuredClone(wire); request[field] = 'private'; expect(() => fromValue(CatalogInputSerde, request)).toThrow(); const result = structuredClone(encoded); result[field] = 'private'; expect(() => fromValue(CatalogOutputSerde, result)).toThrow();}
});
test('envelopes_reject_extra_authority_and_unknown_status_or_rejection', () => {
  for (const value of [{cborBase64: 'AA==', database: 'private'}, {candidateJson: '{}'}, {}]) expect(() => fromValue(ContextMetadataRequestV1Serde, value)).toThrow();
  for (const value of [{status: 'projected', bodyJson: '{}', sql: 'private'}, {status: 'rejected', reason: 'unknown'}, {status: 'unavailable'}]) expect(() => fromValue(ContextMetadataDecisionV1Serde, value)).toThrow();
  const input = {paperId: 'paper', base: {}, creators: [], identifiers: []}; for (const field of ['database', 'sourcePath', 'model', 'conversation']) {const candidate = {...input, [field]: 'private'}; expect(() => fromValue(ContextMetadataInputV1Serde, candidate)).toThrow();}
  expect(() => fromValue(ContextMetadataOutcomeV1Serde, {input: {cborBase64: 'AA=='}, decision: {status: 'rejected', reason: 'invalidBase'}, handle: 'private'})).toThrow();
  for (const pairs of [[['one']], [['one', 'two', 'three']], [[null, 'role']]]) {const candidate = {...input, creators: pairs}; expect(() => fromValue(ContextMetadataInputV1Serde, candidate)).toThrow();}
});
