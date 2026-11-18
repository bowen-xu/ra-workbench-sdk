/** Original candidate_review/generic.rs complete finite binding case. */
import {expect, test} from 'vitest';
import {type GenericPromotionInputV1, genericPromotionIsBoundTo} from '@research-assistant/workbench-backend-sdk/candidate-review/generic';
import {ReviewInputV1Serde, reviewMatchesDecision, type ReviewInputV1, type ReviewDecisionV1} from '@research-assistant/workbench-backend-sdk/candidate-review/wire';
import type {AcceptedReadingUnitV1} from '@research-assistant/workbench-backend-sdk/reading-units/accepted';
import {roundtrip} from './fixture.mts';
test('finite_generic_frames_roundtrip_and_reject_wrong_storage_scope_and_family', () => {
  const input: GenericPromotionInputV1 = {payload: {kind: 'selection_explanation_v1'}, readingUnitTitle: null, projectId: null, paperId: 'paper', anchorIds: ['anchor'], provenanceKind: 'ai_accepted_unchanged', candidateId: 'candidate', candidateRevision: 1n}, unit: AcceptedReadingUnitV1 = {projectId: null, paperId: 'paper', unitKind: 'other', title: 'Reviewed', body: 'Original', provenanceKind: input.provenanceKind, epistemicRole: 'source_paraphrase', anchorIds: [...input.anchorIds], candidateId: input.candidateId, candidateRevision: 1n}, request: ReviewInputV1 = {kind: 'genericPromotion', input: {...input}}, response: ReviewDecisionV1 = {kind: 'genericPromotion', result: {Ok: {kind: 'readingUnits', units: [{...unit}]}}};
  expect(reviewMatchesDecision(request, response)).toBe(true); expect(roundtrip(ReviewInputV1Serde, request)).toEqual(request); const changed = {...unit, paperId: 'outside'}; expect(reviewMatchesDecision(request, {kind: 'genericPromotion', result: {Ok: {kind: 'readingUnits', units: [changed]}}})).toBe(false);
  const validation: ReviewInputV1 = {kind: 'readingUnitValidation', ordinal: 1n, draft: unit}; expect(reviewMatchesDecision(validation, {kind: 'validated', rejection: null})).toBe(false); expect(reviewMatchesDecision(validation, {kind: 'readingUnitValidation', rejection: null})).toBe(true); expect(genericPromotionIsBoundTo(input, {kind: 'portrait', candidateId: input.candidateId, candidateRevision: 1n})).toBe(false);
});
