/** Original finite browser capture envelope roundtrip and operation assertions. */
import {expect, test} from 'vitest';
import {CatalogInputSerde, CatalogOutputSerde, catalogInputOperation, catalogOutputOperation, type CatalogInput, type CatalogOutput} from '@research-assistant/workbench-backend-sdk/catalog';
import type {BrowserCaptureInputV1} from '@research-assistant/workbench-backend-sdk/browser-capture';
import {fromValue, roundtrip} from './fixture.mts';
test('finite_capture_operation_and_owned_input_roundtrip_without_execution_handles', () => {
  const input: BrowserCaptureInputV1 = {kind: 'items', scope: 'receiver', payload: {sessionID: 'capture', items: [{id: 18446744073709551615n, extra: -0.0}]}, doi: [{display: '', normalized: ''}]}, request: CatalogInput = {kind: 'prepareBrowserCapture', input: structuredClone(input)};
  expect(catalogInputOperation(request)).toBe('prepareBrowserCapture'); expect(roundtrip(CatalogInputSerde, request)).toEqual(request);
  const response: CatalogOutput = {kind: 'browserCapture', input, preparation: {kind: 'rejected', reason: 'invalidInput'}};
  expect(catalogOutputOperation(response)).toBe(catalogInputOperation(request)); expect(roundtrip(CatalogOutputSerde, response)).toEqual(response); expect(() => fromValue(CatalogInputSerde, {kind: 'prepareBrowserCapture', input: {kind: 'selectedLibrary', connection: {}}})).toThrow();
});
