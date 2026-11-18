/** Both original doi_metadata.rs HTTP owned-value tests. */
import {expect, test} from 'vitest';
import {DoiHttpErrorV1Serde, DoiHttpBodyV1Serde, type DoiHttpErrorV1} from '@research-assistant/workbench-backend-sdk/doi-metadata';
import {fromValue, toValue} from './fixture.mts';
test('http_results_preserve_known_status_and_safe_cause', () => {
  const errors: readonly DoiHttpErrorV1[] = [{kind: 'invalidResolver', cause: 'synthetic URL'}, {kind: 'client', cause: 'synthetic client'}, {kind: 'send', cause: 'synthetic send'}, {kind: 'notFound'}, {kind: 'status', status: 503, cause: 'synthetic status'}, {kind: 'tooLarge', status: 200}, {kind: 'read', status: 200, cause: 'synthetic read'}, {kind: 'utf8', status: 200, cause: 'synthetic UTF-8'}];
  for (const error of errors) expect(fromValue(DoiHttpErrorV1Serde, toValue(DoiHttpErrorV1Serde, error))).toEqual(error); expect(toValue(DoiHttpErrorV1Serde, {kind: 'notFound'})).toEqual({kind: 'notFound'});
  const body = {contentType: 'application/json', body: '{"raw":true}', finalHttps: true}, wire = {contentType: 'application/json', body: '{"raw":true}', finalHttps: true}; expect(toValue(DoiHttpBodyV1Serde, body)).toEqual(wire); expect(fromValue(DoiHttpBodyV1Serde, wire)).toEqual(body);
});
test('http_contract_rejects_unknown_and_incomplete_shapes', () => {
  for (const invalid of [{kind: 'invalidResolver', cause: 'safe', url: 'forbidden'}, {kind: 'client'}, {kind: 'send', cause: 'safe', proxy: 'forbidden'}, {kind: 'status', cause: 'safe'}, {kind: 'notFound', cause: 'extra'}, {kind: 'arbitraryRequest', url: 'https://example.invalid'}]) expect(() => fromValue(DoiHttpErrorV1Serde, invalid)).toThrow(); expect(() => fromValue(DoiHttpBodyV1Serde, {body: 'x', contentType: 'x'})).toThrow();
});
