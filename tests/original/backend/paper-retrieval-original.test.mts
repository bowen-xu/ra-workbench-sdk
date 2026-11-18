/** Original paper_retrieval.rs complete nullable observation case. */
import {expect, test} from 'vitest';
import {PaperRetrievalInputV1Serde} from '@research-assistant/workbench-backend-sdk/paper-retrieval';
import {CatalogInputSerde, catalogInputOperation, catalogOutputOperation, type CatalogInput, type CatalogOutput} from '@research-assistant/workbench-backend-sdk/catalog';
import {fromValue, toValue, object} from './fixture.mts';
test('paper_scope_is_explicit_and_nullable_observation_is_required', () => {
  const wire = {paperId: ' raw-paper ', query: ' \tquestion Ω\0 ', row: null}, input = fromValue(PaperRetrievalInputV1Serde, structuredClone(wire)); expect(toValue(PaperRetrievalInputV1Serde, input)).toEqual(wire); const request: CatalogInput = {kind: 'decidePaperRetrievalTrace', input: structuredClone(input)}; expect(catalogInputOperation(request)).toBe('decidePaperRetrievalTrace'); const response: CatalogOutput = {kind: 'paperRetrievalTrace', outcome: {input, decision: {status: 'rejected', reason: 'not_found'}}}; expect(catalogOutputOperation(response)).toBe(catalogInputOperation(request));
  for (const key of ['paperId', 'query', 'row']) {const invalid = object(structuredClone(wire)); delete invalid[key]; expect(() => fromValue(PaperRetrievalInputV1Serde, invalid)).toThrow();} expect(() => fromValue(PaperRetrievalInputV1Serde, {...wire, sql: 'not an execution grant'})).toThrow();
});
