/** All original knowledge_promotion/identity.rs two cases. */
import {expect, test} from 'vitest';
import * as i from '@research-assistant/workbench-backend-sdk/knowledge-promotion/identity';
import {fromValue, toValue} from './fixture.mts';
test('original_identity_drafts_and_event_snapshots_keep_their_wire_fields', () => {
  const draft = {survivorId: ' survivor Ω ', survivorExpectedRevision: -1n, sources: [{id: 'source', expectedRevision: 2n}], rationale: ' reason '}; expect(toValue(i.ConceptMergeDraftSerde, fromValue(i.ConceptMergeDraftSerde, structuredClone(draft)))).toEqual(draft);
  const summary = {id: 'source', label: 'Label Ω', revision: 2n, termCount: 3n, definitionCount: 4n, sourceCount: 5n}, impact = {survivor: summary, sources: [summary], affectedRelationIds: [' relation ']}; expect(toValue(i.ConceptMergeImpactSerde, fromValue(i.ConceptMergeImpactSerde, structuredClone(impact)))).toEqual(impact);
  const event = {id: 'event', operation: 'merge', survivor: summary, sources: [summary], affectedRelationIds: [' relation '], activeSourceIds: ['source'], rationale: ' reason ', createdAt: 'time'}; expect(toValue(i.ConceptIdentityEventSerde, fromValue(i.ConceptIdentityEventSerde, structuredClone(event)))).toEqual(event);
});
test('identity_request_envelope_is_finite_and_retains_owned_drafts', () => {
  const input = {kind: 'split', draft: {mergeEventId: ' event ', sourceConceptIds: ['source'], rationale: ' Ω '}}; expect(toValue(i.IdentityRequestV1Serde, fromValue(i.IdentityRequestV1Serde, structuredClone(input)))).toEqual(input); expect(() => fromValue(i.IdentityRequestV1Serde, {kind: 'list', sql: 'select 1'})).toThrow(); expect(() => fromValue(i.IdentityRequestV1Serde, {kind: 'unknown'})).toThrow();
});
