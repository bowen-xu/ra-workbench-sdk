/** Original candidate_review/items/tests.rs full source-family and selected-anchor case. */
import {expect, test} from 'vitest';
import {ConceptSuggestionSerde} from '@research-assistant/workbench-backend-sdk/candidate-contracts';
import {ItemReviewInputV1Serde, itemReviewMatchesDecision, type ItemReviewInputV1, type ItemReviewDecisionV1} from '@research-assistant/workbench-backend-sdk/candidate-review/items';
import {fromValue, roundtrip} from './fixture.mts';
test('selected_item_binding_rejects_wrong_family_text_and_unselected_anchor', () => {
  const payload = {kind: 'concept_suggestion_v1', schemaVersion: 1n, suggestions: [{id: 's', term: 'Term', explanation: 'Original', epistemicRole: 'source_paraphrase', evidenceItemIds: ['selected']}]}, request: ItemReviewInputV1 = {kind: 'select', payload: structuredClone(payload), suggestionId: 's'}, selected = fromValue(ConceptSuggestionSerde, structuredClone(payload.suggestions[0])); let response: ItemReviewDecisionV1 = {kind: 'selected', result: {Ok: {...selected, kind: 'concept'}}};
  expect(itemReviewMatchesDecision(request, response)).toBe(true); expect(roundtrip(ItemReviewInputV1Serde, request)).toEqual(request); response = {kind: 'selected', result: {Ok: {...selected, kind: 'concept', explanation: 'Changed'}}}; expect(itemReviewMatchesDecision(request, response)).toBe(false);
  const anchors: ItemReviewInputV1 = {kind: 'anchors', evidenceIds: ['selected'], sources: [['selected', 'inside'], ['other', 'outside']]}; expect(itemReviewMatchesDecision(anchors, {kind: 'anchors', result: {Ok: ['outside']}})).toBe(false); expect(itemReviewMatchesDecision(anchors, {kind: 'checked', rejection: null})).toBe(false);
});
