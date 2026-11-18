/** All five original attachments/tests.rs cases and original rename helper. */
import {expect, test} from 'vitest';
import {ReadingPositionSerde, AttachmentRemovalResultSerde, PageTextSerde, attachmentRejectionV1Code, attachmentRejectionV1Message, type AttachmentPrepareInputV1} from '@research-assistant/workbench-backend-sdk/attachments';
import {CatalogInputSerde, CatalogOutputSerde, catalogInputOperation, catalogOutputOperation, type CatalogInput, type CatalogOutput} from '@research-assistant/workbench-backend-sdk/catalog';
import {F64BitsV1} from '@research-assistant/workbench-backend-sdk/duplicate-review';
import type {JsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';
import {fromValue, toValue, roundtrip, object, text, errorMessage} from './fixture.mts';
function rename(): AttachmentPrepareInputV1 {return {kind: 'rename', request: {itemId: ' item\0 ', attachmentId: ' attachment ', displayName: '\n 名称.pdf \t'}};}
function f64FromBits(bits: bigint): number {const view = new DataView(new ArrayBuffer(8)); view.setBigUint64(0, bits, false); return view.getFloat64(0, false);}
function f64ToBits(value: number): bigint {const view = new DataView(new ArrayBuffer(8)); view.setFloat64(0, value, false); return view.getBigUint64(0, false);}
test('original_public_output_order_and_explicit_nullable_fields_are_preserved', () => {
  expect(text(ReadingPositionSerde.encode({pageIndex: -1, zoom: 1.25, viewStateJson: null}))).toBe('{"pageIndex":-1,"zoom":1.25,"viewStateJson":null}');
  expect(text(AttachmentRemovalResultSerde.encode({fileStatus: 'retained', warning: null}))).toBe('{"fileStatus":"retained","warning":null}');
  const raw = ' \n{"extra":true} '; expect(toValue(ReadingPositionSerde, {pageIndex: 2147483647, zoom: 0.5, viewStateJson: raw})).toEqual({pageIndex: 2147483647n, zoom: 0.5, viewStateJson: raw}); expect(toValue(AttachmentRemovalResultSerde, {fileStatus: 'cleanup_failed', warning: 'original warning'})).toEqual({fileStatus: 'cleanup_failed', warning: 'original warning'});
});
test('original_page_text_keeps_i32_order_duplicates_unknown_fields_and_diagnostics', () => {
  const pages = [{pageIndex: -2147483648n, text: ' raw\0 ', extra: true}, {pageIndex: -2147483648n, text: 'second'}].map(value => fromValue(PageTextSerde, value));
  expect(pages).toHaveLength(2); expect(pages[0].pageIndex).toBe(-2147483648); expect(pages[0].text).toBe(' raw\0 '); expect(pages[1].text).toBe('second');
  for (const invalid of [{pageIndex: 2147483648n, text: 'x'}, {pageIndex: 0n}, {pageIndex: 0n, text: null}]) expect(() => fromValue(PageTextSerde, invalid)).toThrow();
  expect(errorMessage(() => fromValue(PageTextSerde, false))).toBe('invalid type: boolean `false`, expected struct PageText');
});
test('catalog_has_only_two_preparations_with_exact_echo_and_plan_shapes', () => {
  const input: CatalogInput = {kind: 'prepareLiteratureAttachment', input: rename()}, wire = toValue(CatalogInputSerde, input);
  expect(wire).toEqual({kind: 'prepareLiteratureAttachment', input: {kind: 'rename', request: {itemId: ' item\0 ', attachmentId: ' attachment ', displayName: '\n 名称.pdf \t'}}}); expect(catalogInputOperation(input)).toBe('prepareLiteratureAttachment'); expect(fromValue(CatalogInputSerde, wire)).toEqual(input);
  const renamed = rename(); if (renamed.kind !== 'rename') throw new Error('unreachable original rename branch');
  const output: CatalogOutput = {kind: 'literatureAttachmentPreparation', outcome: {status: 'ready', plan: {kind: 'rename', request: renamed.request, displayName: '名称.pdf'}}}, value = object(toValue(CatalogOutputSerde, output)), outcome = object(value.outcome), plan = object(outcome.plan);
  expect(value.kind).toBe('literatureAttachmentPreparation'); expect(outcome.status).toBe('ready'); expect(plan.kind).toBe('rename'); expect(plan.displayName).toBe('名称.pdf'); expect(catalogOutputOperation(output)).toBe('prepareLiteratureAttachment'); expect(fromValue(CatalogOutputSerde, value)).toEqual(output);
});
test('private_zoom_bits_and_raw_optional_json_survive_repeated_wire_roundtrips', () => {
  for (const bits of [0n, 0x8000000000000000n, 0x3fefffffffffffffn, 0x0b777f245544ff83n, 0x4007ffffffffffffn, 0x7ff0000000000000n, 0x7ff8000000000042n]) for (const raw of [null, 'null', '  {"extra":true} \n']) {
    const request = {itemId: 'i', attachmentId: 'a', pageIndex: -2147483648, zoom: F64BitsV1.fromF64(f64FromBits(bits)), viewStateJson: raw};
    // Keep the original class constructor as the producer; clone the immutable request fields only.
    let input: CatalogInput = {kind: 'prepareLiteratureAttachment', input: {kind: 'saveReadingState', request: {...request}}};
    for (let iteration = 0; iteration < 4; iteration++) input = roundtrip(CatalogInputSerde, input);
    if (input.kind !== 'prepareLiteratureAttachment' || input.input.kind !== 'saveReadingState') throw new Error('unreachable original saveReadingState branch'); const decoded = input.input.request;
    expect(decoded).toEqual(request); expect(f64ToBits(decoded.zoom.toF64())).toBe(bits);
  }
});
test('new_wire_rejects_extra_authority_unsupported_branches_and_nonstring_reasons', () => {
  const original = object(toValue(CatalogInputSerde, {kind: 'prepareLiteratureAttachment', input: rename()}));
  const mutateInputs: readonly ((value: Record<string, JsonValue>) => void)[] = [v => {v.sql = 'private';}, v => {object(v.input).steps = [];}, v => {object(object(v.input).request).path = '/private';}, v => {object(v.input).kind = 'attach';}, v => {object(v.input).kind = 'read';}, v => {object(object(v.input).request).displayName = null;}];
  for (const mutate of mutateInputs) {const value = structuredClone(original); mutate(value); expect(() => fromValue(CatalogInputSerde, value)).toThrow();}
  const output: CatalogOutput = {kind: 'literatureAttachmentPreparation', outcome: {status: 'rejected', input: rename(), reason: 'invalidAttachmentName'}}, originalOutput = object(toValue(CatalogOutputSerde, output)); expect(fromValue(CatalogOutputSerde, originalOutput)).toEqual(output);
  const mutateOutputs: readonly ((value: Record<string, JsonValue>) => void)[] = [v => {object(v.outcome).reason = {invalidAttachmentName: null};}, v => {object(v.outcome).reason = ['invalidAttachmentName'];}, v => {object(v.outcome).reason = 'unknown';}, v => {object(v.outcome).sql = 'private';}, v => {object(object(object(v.outcome).input).request).writer = 'private';}];
  for (const mutate of mutateOutputs) {const value = structuredClone(originalOutput); mutate(value); expect(() => fromValue(CatalogOutputSerde, value)).toThrow();}
  expect(attachmentRejectionV1Code('invalidAttachmentName')).toBe('attachment_name_invalid'); expect(attachmentRejectionV1Message('invalidAttachmentName')).toBe('附件名称不能为空、超过 255 个字符或包含控制字符'); expect(attachmentRejectionV1Code('invalidReaderViewState')).toBe('invalid_input'); expect(attachmentRejectionV1Message('invalidReaderViewState')).toBe('阅读位置不是有效的 ReaderViewStateV2');
});
