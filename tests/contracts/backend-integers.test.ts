import {expect, test} from 'vitest';
import {I64_MIN, I64_MAX, U64_MAX, IntegerRangeError, toI64, toU64} from '@research-assistant/workbench-backend-sdk/integers';

test('full original signed and unsigned widths remain exact', () => {
  for (const value of [I64_MIN, I64_MAX, 0n, 9_007_199_254_740_993n]) {
    expect(toI64(value.toString())).toBe(value);
    expect(toI64(value)).toBe(value);
  }
  expect(toU64(U64_MAX.toString())).toBe(U64_MAX);
  expect(toU64(42)).toBe(42n);
  expect(toI64(-42)).toBe(-42n);
  expect(toU64(Number.MAX_SAFE_INTEGER)).toBe(9_007_199_254_740_991n);
});

test.each([9_007_199_254_740_992, Number(U64_MAX), Infinity, NaN, 1.5, -0,
  '18446744073709551616', '-1', '1.0', '1e3', ' 1', '+1', '01', '-0', ''])('rejects invalid u64 adapter input %s', (value) => {
  expect(() => toU64(value)).toThrow(IntegerRangeError);
});

test('signed overflow is rejected before encoding', () => {
  expect(() => toI64(I64_MIN - 1n)).toThrow(IntegerRangeError);
  expect(() => toI64(I64_MAX + 1n)).toThrow(IntegerRangeError);
});
