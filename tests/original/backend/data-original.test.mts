/** Three original data cases not fully represented by existing direct validation tests; other four remain read-only. */
import {expect, test} from 'vitest';
import {DataValueSerde, DataResourceGrantSerde, DataCallSerde, DataRowsSerde, DataResultSerde, DataValueError, DataValidationError, validateDataValue, validateDataCallFor, validateDataRowsFor, type DataType, type DataValue, type DataResourceGrant, type DataCall, type DataField} from '@research-assistant/workbench-backend-sdk/data';
import {fromValue, toValue, roundtrip, object, array} from './fixture.mts';
function field(dataType: DataType, nullable: boolean): DataField {return {dataType, nullable};}
function grant(): DataResourceGrant {return {id: 'source.annotation.by-target', version: 1, sha256: 'a1'.repeat(32), access: 'read', parameters: [field('text', false)], columns: [field('integer', false), field('text', true)]};}
function call(arguments_: readonly DataValue[]): DataCall {const declaration = grant(); return {id: declaration.id, version: declaration.version, arguments: arguments_};}
function rejected(action: () => void): DataValidationError {try {action();} catch (cause) {expect(cause).toBeInstanceOf(DataValidationError); if (!(cause instanceof DataValidationError)) throw cause; return cause;} throw new Error('original validation unexpectedly succeeded');}
test('tagged_values_preserve_integer_limits_bytes_null_and_finite_reals', () => {
  const values: readonly DataValue[] = [{kind: 'null', value: null}, {kind: 'integer', value: -9223372036854775808n}, {kind: 'integer', value: 9223372036854775807n}, {kind: 'integer', value: 9007199254740993n}, {kind: 'real', value: -Number.MAX_VALUE}, {kind: 'real', value: 2.2250738585072014e-308}, {kind: 'real', value: 0.0}, {kind: 'text', value: '合成内容\0\n'}, {kind: 'blob', value: [0, 127, 255]}];
  for (const value of values) expect(roundtrip(DataValueSerde, value)).toEqual(value); expect(toValue(DataValueSerde, {kind: 'null', value: null})).toEqual({kind: 'null', value: null});
  for (const wire of ['{"kind":"integer","value":9223372036854775808}', '{"kind":"integer","value":-9223372036854775809}', '{"kind":"integer","value":1.5}', '{"kind":"blob","value":[256]}', '{"kind":"null"}', '{"kind":"null","value":0}']) expect(() => DataValueSerde.decode(new TextEncoder().encode(wire))).toThrow();
});
test('non_finite_reals_cannot_be_encoded_or_used_as_arguments_or_cells', () => {
  for (const real of [NaN, Infinity, -Infinity]) {
    const value: DataValue = {kind: 'real', value: real};
    try {validateDataValue(value); throw new Error('original non-finite value unexpectedly valid');} catch (cause) {expect(cause).toBeInstanceOf(DataValueError); if (!(cause instanceof DataValueError)) throw cause; expect(cause.code).toBe('NonFiniteReal');}
    expect(() => DataValueSerde.encode(value)).toThrow();
    const declaration = {...grant(), parameters: [field('real', false)]}, argument = rejected(() => validateDataCallFor(call([value]), declaration)); expect(argument.code).toBe('Argument'); expect(argument.details.index).toBe(0); expect(argument.details.source).toBeInstanceOf(DataValueError); expect(argument.details.source?.code).toBe('NonFiniteReal');
    const cell = rejected(() => validateDataRowsFor({rows: [[value]]}, {...declaration, columns: [field('real', false)]})); expect(cell.code).toBe('Cell'); expect(cell.details.row).toBe(0); expect(cell.details.column).toBe(0); expect(cell.details.source).toBeInstanceOf(DataValueError); expect(cell.details.source?.code).toBe('NonFiniteReal');
  }
  expect(() => DataValueSerde.decode(new TextEncoder().encode('{"kind":"real","value":1e400}'))).toThrow();
});
test('wire_shapes_reject_unknown_fields_and_unknown_variants', () => {
  for (const wire of [{kind: 'null', value: null, extra: 1n}, {kind: 'integer', value: 1n, sql: 'unused'}, {kind: 'text', value: 's', extra: null}, {kind: 'date', value: '2026-11-05'}]) expect(() => fromValue(DataValueSerde, wire)).toThrow();
  let wire = object(toValue(DataResourceGrantSerde, grant())); wire.sql = 'unused'; expect(() => fromValue(DataResourceGrantSerde, wire)).toThrow();
  wire = object(toValue(DataResourceGrantSerde, grant())); object(array(wire.parameters)[0]).extra = true; expect(() => fromValue(DataResourceGrantSerde, wire)).toThrow();
  expect(() => fromValue(DataCallSerde, {id: 'x', version: 1n, arguments: [], sql: 'unused'})).toThrow(); expect(() => fromValue(DataRowsSerde, {rows: [], truncated: true})).toThrow();
  for (const value of [{kind: 'affected', value: 0n, extra: 1n}, {kind: 'rows', value: {rows: [], extra: 1n}}, {kind: 'rawSql', value: 'unused'}]) expect(() => fromValue(DataResultSerde, value)).toThrow();
});
