/** Both original paper_confirmation.rs cases. */
import {expect, test} from 'vitest';
import {PaperConfirmationRequestV1Serde, contracts} from '@research-assistant/workbench-backend-sdk/paper-confirmation';
import {fromValue, toValue, object} from './fixture.mts';
test('original_confirmation_drafts_keep_fields_and_unknown_field_compatibility', () => {
  for (const value of [{kind: 'confirmOverview', draft: {candidateId: 'candidate', candidateRevision: 3n, fieldKinds: ['research_question'], scopeKind: 'field', projectId: null, idempotencyKey: 'key', legacyExtra: 'ignored'}}, {kind: 'undoOverview', draft: {batchId: 'batch', idempotencyKey: 'undo', fieldKind: 'research_question'}}, {kind: 'confirmPaper', draft: {paperId: 'paper', projectId: 'project', metadataFieldNames: ['title'], overviewTargets: [{candidateId: 'candidate', candidateRevision: 3n, fieldKinds: ['research_question']}], idempotencyKey: 'paper-key'}}, {kind: 'undoPaper', draft: {batchId: 'batch', idempotencyKey: 'undo-paper'}}]) {const request = fromValue(PaperConfirmationRequestV1Serde, value), encoded = object(toValue(PaperConfirmationRequestV1Serde, request)); expect(fromValue(PaperConfirmationRequestV1Serde, structuredClone(encoded))).toEqual(request); expect(Object.hasOwn(object(encoded.draft), 'legacyExtra')).toBe(false);}
  expect(() => fromValue(PaperConfirmationRequestV1Serde, {kind: 'undoPaper', draft: {batchId: 'batch', idempotencyKey: 'key'}, sql: 'arbitrary execution'})).toThrow();
});
test('original_batch_output_keeps_camel_case_and_optional_omissions', () => {
  const batch: contracts.AiOverviewConfirmationBatch = {id: 'batch', candidateId: 'candidate', candidateRevision: 3n, scopeKind: 'field', paperId: 'paper', projectId: null, idempotencyKey: 'key', createdAt: 'created', fieldConfirmations: [], active: true, undoneAt: null}; expect(toValue(contracts.AiOverviewConfirmationBatchSerde, batch)).toEqual({id: 'batch', candidateId: 'candidate', candidateRevision: 3n, scopeKind: 'field', paperId: 'paper', idempotencyKey: 'key', createdAt: 'created', fieldConfirmations: [], active: true});
});
